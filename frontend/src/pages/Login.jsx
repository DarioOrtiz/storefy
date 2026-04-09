import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Button, TextField, Typography, Paper, Alert, CircularProgress } from '@mui/material';
import { Store } from 'lucide-react';
import api from '../services/api';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });

      localStorage.setItem('token', response.data.access_token);
      navigate('/dashboard');
    } catch (err) {
      console.log(err.response?.data);
      setError(err.response?.data?.detail || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ 
      display: 'flex', 
      minHeight: '100vh', 
      alignItems: 'center', 
      justifyContent: 'center',
      bgcolor: 'background.default',
      p: 2
    }}>
      <Paper elevation={0} sx={{ 
        p: 4, 
        width: '100%', 
        maxWidth: 400, 
        borderRadius: 4,
        boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.1)'
      }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
          <Box sx={{ 
            bgcolor: 'primary.main', 
            p: 2, 
            borderRadius: 3, 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            mb: 2
          }}>
            <Store size={40} color="white" />
          </Box>
          <Typography variant="h4" component="h1" fontWeight="bold" color="primary.main">
            Storefy
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center" mt={1}>
            Sistema de gestión para autoservices y minimarkets
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

        <form onSubmit={handleLogin}>
          <TextField
            label="Correo Electrónico"
            variant="outlined"
            fullWidth
            required
            margin="normal"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
          <TextField
            label="Contraseña"
            type="password"
            variant="outlined"
            fullWidth
            required
            margin="normal"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
          
          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            disabled={loading}
            sx={{ mt: 3, py: 1.5, fontSize: '1.1rem' }}
          >
            {loading ? <CircularProgress size={28} color="inherit" /> : 'Ingresar'}
          </Button>
        </form>
        
        <Box mt={3} textAlign="center">
          <Typography variant="caption" color="text.secondary">
            Demo credentials: admin@storefy.com / admin123
          </Typography>
        </Box>
      </Paper>
    </Box>
  );
};

export default Login;
