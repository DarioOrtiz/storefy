import React from 'react';
import { Box, Typography, Divider } from '@mui/material';

// Este componente se muestra sólo al imprimir usando CSS @media print
const TicketPrinter = ({ data }) => {
  if (!data) return null;

  return (
    <Box 
      id="printable-ticket"
      sx={{ 
        display: 'none', 
        '@media print': {
          display: 'block',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '80mm', // Ancho estándar de impresora térmica
          margin: 0,
          padding: '10px',
          bgcolor: 'white',
          color: 'black',
        }
      }}
    >
      <Box textAlign="center" mb={1}>
        <Typography variant="h6" fontWeight="bold">{data.empresa}</Typography>
        <Typography variant="body2">{data.fecha}</Typography>
      </Box>
      <Divider sx={{ my: 1, borderStyle: 'dashed' }} />
      
      <Box mb={1}>
        <Typography variant="body2" fontWeight="bold">CANT DESCRIPCION   SUBTOTAL</Typography>
        {data.detalles.map((item, index) => (
          <Box key={index} display="flex" justifyContent="space-between" mt={0.5}>
            <Typography variant="body2">{item.cantidad}x {item.nombre.substring(0, 15)}</Typography>
            <Typography variant="body2">${(item.precio * item.cantidad).toFixed(2)}</Typography>
          </Box>
        ))}
      </Box>
      
      <Divider sx={{ my: 1, borderStyle: 'dashed' }} />
      <Box display="flex" justifyContent="space-between" mb={0.5}>
        <Typography variant="body1" fontWeight="bold">TOTAL</Typography>
        <Typography variant="body1" fontWeight="bold">${data.total.toFixed(2)}</Typography>
      </Box>
      <Box display="flex" justifyContent="space-between" mb={2}>
        <Typography variant="body2">PAGO</Typography>
        <Typography variant="body2" sx={{ textTransform: 'uppercase' }}>{data.metodo_pago}</Typography>
      </Box>
      
      <Box textAlign="center">
        <Typography variant="body2">¡Gracias por su compra!</Typography>
      </Box>
    </Box>
  );
};

export default TicketPrinter;
