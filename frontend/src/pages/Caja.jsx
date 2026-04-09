import React, { useState, useEffect } from 'react';
import { Box, Typography, Button, Paper, TextField, Divider, Grid } from '@mui/material';
import { DoorOpen, DoorClosed, DollarSign, CreditCard } from 'lucide-react';
import api from '../services/api';
import Swal from 'sweetalert2';
import { formatGs } from '../utils/format';
import { format } from 'date-fns';


const Caja = () => {
  const [cajaAbierta, setCajaAbierta] = useState(false);
  const [cajaInfo, setCajaInfo] = useState(null);
  const [cajaInicialForm, setCajaInicialForm] = useState('');

  const fetchCaja = async () => {
    try {
      const res = await api.get('/caja/actual');
      setCajaInfo(res.data);
      setCajaAbierta(true);
    } catch (error) {
      console.error('Error cargando caja', error);
      setCajaAbierta(false);
      setCajaInfo(null);
    }
  };

   useEffect(() => {
     const fetchData = async () => {
       await fetchCaja();
     };
     fetchData();
   }, []);

  const handleAbrir = async () => {
    try {
      await api.post('/caja/abrir', { caja_inicial: parseFloat(cajaInicialForm) || 0 });
      Swal.fire('Éxito', 'Caja abierta correctamente', 'success');
      fetchCaja();
    } catch (error) {
      Swal.fire('Error', error.response?.data?.detail || 'Error al abrir caja', 'error');
    }
  };

  const handleCerrar = async () => {
    const result = await Swal.fire({
      title: '¿Cerrar Caja?',
      html: `Estarás cerrando la caja con un saldo final de <b>${formatGs((cajaInfo?.caja_inicial || 0) + (cajaInfo?.efectivo || 0))}</b>`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cerrar'
    });

    if (result.isConfirmed) {
      try {
        await api.post('/caja/cerrar');
        Swal.fire('Éxito', 'Caja cerrada y guardada', 'success');
        fetchCaja();
      } catch (error) {
        console.error('Error cargando caja', error);
      }
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" mb={3}>Caja Diaria</Typography>
      
      {!cajaAbierta ? (
        <Paper sx={{ p: 4, maxWidth: 500, mx: 'auto', textAlign: 'center' }}>
          <DoorOpen size={64} color="#9CA3AF" style={{ marginBottom: 16 }} />
          <Typography variant="h5" mb={1}>La caja está cerrada</Typography>
          <Typography color="text.secondary" mb={3}>Abre la caja para comenzar a registrar ventas hoy.</Typography>
          
          <TextField 
            label="Monto Inicial (Efectivo en caja)" 
            type="number" 
            fullWidth 
            value={cajaInicialForm}
            onChange={(e) => setCajaInicialForm(e.target.value)}
            sx={{ mb: 3 }}
          />
          <Button variant="contained" size="large" fullWidth onClick={handleAbrir}>
            Abrir Caja
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 4 }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6">Detalles de Caja</Typography>
                <Typography color="success.main" fontWeight="bold" bgcolor="success.light" px={1} py={0.5} borderRadius={1}>ABIERTA</Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" mb={2}>
                Fecha de apertura: {cajaInfo && format(new Date(cajaInfo.fecha_apertura), 'dd/MM/yyyy HH:mm')}
              </Typography>
              
              <Box my={3}>
                <Grid container spacing={2}>
                  <Grid item xs={6}><Typography color="text.secondary">Caja Inicial:</Typography></Grid>
                  <Grid item xs={6}><Typography align="right" fontWeight="bold">{formatGs(cajaInfo?.caja_inicial)}</Typography></Grid>
                  
                  <Grid item xs={6}><Typography color="text.secondary">Ventas Efectivo:</Typography></Grid>
                  <Grid item xs={6}><Typography align="right" color="success.main">+{formatGs(cajaInfo?.efectivo)}</Typography></Grid>
                  
                  <Grid item xs={6}><Typography color="text.secondary">Ventas Tarjeta:</Typography></Grid>
                  <Grid item xs={6}><Typography align="right" color="primary.main">+{formatGs(cajaInfo?.tarjeta)}</Typography></Grid>
                </Grid>
              </Box>
              
              <Divider sx={{ my: 2 }} />
              
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
                <Typography variant="h6">Efectivo Total en Caja:</Typography>
                <Typography variant="h4" fontWeight="bold">{formatGs(cajaInfo?.caja_inicial + cajaInfo?.efectivo)}</Typography>
              </Box>
              
              <Button 
                variant="contained" 
                color="error" 
                size="large" 
                fullWidth 
                startIcon={<DoorClosed />}
                onClick={handleCerrar}
              >
                Cerrar Caja
              </Button>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={6}>
             <Grid container spacing={2}>
                <Grid item xs={12}>
                  <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2, bgcolor: 'primary.main', color: 'white' }}>
                    {/* <DollarSign size={40} /> */}
                    <Box sx={{ fontSize: 40, fontWeight: 'bold' }}>₲</Box>
            
                    <Box>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>Ventas Totales Hoy</Typography>
                      <Typography variant="h4" fontWeight="bold">{formatGs(cajaInfo?.ventas_totales)}</Typography>
                    </Box>
                  </Paper>
                </Grid>
                <Grid item xs={12}>
                  <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2, bgcolor: '#4B5563', color: 'white' }}>
                    <CreditCard size={40} />
                    <Box>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>Ingresos por Tarjeta (No en caja física)</Typography>
                      <Typography variant="h4" fontWeight="bold">{formatGs(cajaInfo?.tarjeta)}</Typography>
                    </Box>
                  </Paper>
                </Grid>
             </Grid>
          </Grid>
        </Grid>
      )}
    </Box>
  );
};

export default Caja;
