import {useCallback, useEffect, useState} from 'react';
import api from '../services/api';
import {toast} from 'react-toastify';

function BorrowerDashboardPage() {
    const [books, setBooks] = useState([]);
    const [borrowedBooks, setBorrowedBooks] = useState([]);
    const [loading, setLoading] = useState(false);

    const refresh = useCallback(async () => {
        const [catalog, history] = await Promise.all([api.get('/books'), api.get('/loans/history')]);
        setBooks(catalog.data);
        setBorrowedBooks(history.data);
    }, []);

    useEffect(() => {
        refresh().catch(() => toast.error('Could not load the catalog and loan history.'));
    }, [refresh]);

    const requestLoan = async (action, bookId) => {
        setLoading(true);
        try {
            const response = await api.post(`/loans/${action}/${bookId}`);
            toast.success(response.data.message);
            await refresh();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Could not update the loan.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-b from-green-100 to-blue-200 p-8">
            <h1 className="text-4xl font-bold mb-6">Available Books</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {books.map((book) => (
                    <div key={book._id} className="bg-white rounded-lg shadow-md p-6">
                        <img src={book.imageUrl} alt={book.title} className="w-full h-48 object-cover mb-4"/>
                        <h2 className="text-2xl font-bold mb-2">{book.title}</h2>
                        <p className="text-gray-600 mb-4">By {book.author}</p>
                        {book.pending || book.borrowed ? (
                            <p className="text-yellow-500">{book.pending ? 'Pending approval' : 'Checked out'}</p>
                        ) : (
                            <button
                                onClick={() => requestLoan('borrow', book._id)}
                                className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600"
                                disabled={loading}
                            >
                                {loading ? 'Processing...' : 'Borrow'}
                            </button>
                        )}
                    </div>
                ))}
            </div>
            <h2 className="text-3xl font-bold mt-10">Borrowed Books</h2>
            <ul>
                {borrowedBooks.map((loan) => (
                    <li key={loan._id}>
                        {loan.book?.title || 'Unknown Book'} - Status: {loan.status}
                        {loan.book && loan.status === 'Approved' && (
                            <button disabled={loading} onClick={() => requestLoan('return', loan.book._id)}
                                    className="ml-3 underline">Request return</button>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default BorrowerDashboardPage;
