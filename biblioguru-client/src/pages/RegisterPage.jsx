import api from '../services/api';
import {useState} from 'react';

function RegisterPage() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            const response = await api.post('/borrowers/register', {
                name, email,
                password,
            });

            if (response.status === 201) {
                alert('Registration successful, please log in.');
            } else {
                alert('Something went wrong, please try again.');
            }
        } catch (error) {
            console.error('Error registering:', error.message);
            alert('Registration failed, please try again.');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-green-100 to-blue-100 p-8">
            <form className="bg-white p-6 rounded-lg shadow-md w-full max-w-md" onSubmit={handleRegister}>
                <h1 className="text-3xl font-bold mb-6 text-center">Register</h1>
                <input
                    type="text"
                    placeholder="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full mb-4 p-2 border rounded-lg"
                    required
                />
                <input type="email" placeholder="Email address" aria-label="Email address" required
                       value={email} onChange={e => setEmail(e.target.value)} className="w-full mb-4 p-2 border rounded-lg"/>
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full mb-4 p-2 border rounded-lg"
                    required
                />
                <button className="bg-blue-500 w-full text-white py-2 rounded-lg font-bold hover:bg-blue-600">
                    Register
                </button>
            </form>
        </div>
    );
}

export default RegisterPage;
