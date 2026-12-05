import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {once} from 'node:events';
import {after, before, test} from 'node:test';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import app from '../server.js';
import Book from '../models/Book.js';
import Borrower from '../models/Borrower.js';
import Loan from '../models/Loan.js';
import User from '../models/User.js';

const accountId = new mongoose.Types.ObjectId();
const secret = randomBytes(32).toString('hex');
const oldSecret = process.env.JWT_SECRET;
let server;
let base;

before(async () => {
    assert.equal(mongoose.connection.readyState, 0);
    process.env.JWT_SECRET = secret;
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    base = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
    if (oldSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = oldSecret;
    if (server) await new Promise(resolve => server.close(resolve));
});

function authorized(path, token) {
    return fetch(base + path, {headers: {Authorization: `Bearer ${token}`}});
}

function mockAccount(t, Model, account) {
    t.mock.method(Model, 'findById', id => {
        assert.equal(id, accountId.toString());
        return {select(fields) {
            assert.equal(fields, '-password');
            return Promise.resolve(account);
        }};
    });
}

test('health responds without a Mongo connection', async () => {
    const res = await fetch(base + '/health');
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {status: 'ok'});
});

test('unknown routes return a JSON 404', async () => {
    const res = await fetch(base + '/missing');
    assert.equal(res.status, 404);
    assert.deepEqual(await res.json(), {error: 'Route not found'});
});

test('management routes require credentials', async () => {
    for (const [method, path] of [['GET', '/borrowers'], ['POST', '/books'], ['GET', '/loans']]) {
        assert.equal((await fetch(base + path, {method})).status, 401);
    }
});

test('rejects malformed, expired and incorrectly signed tokens', async () => {
    const claims = {id: accountId, role: 'admin'};
    for (const token of ['invalid', jwt.sign(claims, secret, {expiresIn: -1}),
        jwt.sign(claims, randomBytes(32))]) {
        assert.equal((await authorized('/loans', token)).status, 401);
    }
});

test('rejects a valid JWT for a deleted account', async t => {
    mockAccount(t, User, null);
    assert.equal((await authorized('/loans', jwt.sign({id: accountId, role: 'admin'}, secret))).status, 401);
});

test('an authenticated borrower can read their history and cannot list all loans', async t => {
    mockAccount(t, Borrower, {id: accountId.toString()});
    t.mock.method(Loan, 'find', filter => {
        assert.deepEqual(filter, {borrower: accountId.toString()});
        return {populate: async () => []};
    });
    const token = jwt.sign({id: accountId}, secret);
    const res = await authorized('/loans/history', token);
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), []);
    assert.equal((await authorized('/loans', token)).status, 403);
});

test('an authenticated admin can list loans', async t => {
    mockAccount(t, User, {id: accountId.toString(), role: 'admin'});
    t.mock.method(Loan, 'find', () => ({populate: async () => []}));
    const res = await authorized('/loans', jwt.sign({id: accountId, role: 'admin'}, secret));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), []);
});

test('Book requires title and author and defaults to available', async () => {
    assert.deepEqual(Object.keys(new Book().validateSync().errors).sort(), ['author', 'title']);
    const book = new Book({title: 'Passing', author: 'Nella Larsen'});
    await book.validate();
    assert.equal(book.borrowed, false);
    assert.equal(book.borrower, null);
});

test('Borrower requires a name, email and password', async () => {
    assert.deepEqual(Object.keys(new Borrower().validateSync().errors).sort(), ['email', 'name', 'password']);
    await new Borrower({name: 'Reader', email: 'reader@example.org', password: randomBytes(32).toString('hex')}).validate();
});

test('Loan requires references and validates status and verification', async () => {
    assert.deepEqual(Object.keys(new Loan().validateSync().errors).sort(), ['book', 'borrower']);
    const loan = new Loan({book: new mongoose.Types.ObjectId(), borrower: accountId});
    await loan.validate();
    assert.equal(loan.status, 'Pending');
    assert.equal(loan.verification, 'Pending');
    loan.status = 'Unknown';
    loan.verification = 'Unknown';
    assert.deepEqual(Object.keys(loan.validateSync().errors).sort(), ['status', 'verification']);
});
