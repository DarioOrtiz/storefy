import React, { useState, useEffect, useRef } from 'react';
import { 
  Box, Paper, Typography, TextField, Button, 
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Divider, Dialog, DialogTitle, DialogContent, DialogActions, FormControl, InputLabel, Select, MenuItem, Tooltip
} from '@mui/material';
import { Trash2, Plus, Minus, Search, CreditCard, Banknote } from 'lucide-react';
import api from '../services/api';
import Swal from 'sweetalert2';
import TicketPrinter from '../components/TicketPrinter';
import { formatGs } from '../utils/format';
import Autocomplete from '@mui/material/Autocomplete';

const POS = () => {
  const [carrito, setCarrito] = useState([]);
  const [codigoBarras, setCodigoBarras] = useState('');
  const [productos, setProductos] = useState([]);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [metodoPago, setMetodoPago] = useState('efectivo');
  const [ticketData, setTicketData] = useState(null);

  const scannerRef = useRef(null);

  useEffect(() => {
    api.get('/productos/').then(res => setProductos(res.data)).catch(console.error);
    if (scannerRef.current) scannerRef.current.focus();
  }, []);

  const handleContainerClick = () => { if (scannerRef.current) scannerRef.current.focus(); };

  const buscarYAgregarProducto = async (busqueda) => {
    if (!busqueda) return;

    try {
      let producto;

      // Si es un número exacto, intentamos buscar por código
      if (/^\d+$/.test(busqueda)) {
        const res = await api.get(`/productos/${busqueda}`);
        producto = res.data;
      } else {
        // Buscar por nombre en la lista de productos ya cargada
        const coincidencia = productos.find(p => p.nombre.toLowerCase().includes(busqueda.toLowerCase()));
        if (!coincidencia) {
          Swal.fire('No encontrado', 'Producto no registrado', 'error');
          return;
        }
        producto = coincidencia;
      }

      // Verificamos stock y agregamos al carrito
      const existe = carrito.find(item => item.id === producto.id);
      if (existe) {
        if (existe.cantidad + 1 > producto.stock) {
          Swal.fire('Stock insuficiente', `Solo quedan ${producto.stock} en stock`, 'warning');
          return;
        }
        setCarrito(carrito.map(item => item.id === producto.id ? { ...item, cantidad: item.cantidad + 1 } : item));
      } else {
        if (producto.stock < 1) {
          Swal.fire('Sin stock', 'Producto agotado', 'error');
          return;
        }
        setCarrito([...carrito, { ...producto, cantidad: 1 }]);
      }

    } catch (err) {
      Swal.fire('No encontrado', 'Producto no registrado', 'error');
      console.error(err);
    } finally {
      setCodigoBarras('');
    }
  };

  const handleScannerInput = (e) => { if (e.key === 'Enter') buscarYAgregarProducto(codigoBarras); };
  const modificarCantidad = (id, delta) => setCarrito(carrito.map(item => {
    if (item.id === id) {
      const nuevaCantidad = item.cantidad + delta;
      if (nuevaCantidad > 0 && nuevaCantidad <= item.stock) return { ...item, cantidad: nuevaCantidad };
    }
    return item;
  }));
  const eliminarDelCarrito = (id) => setCarrito(carrito.filter(item => item.id !== id));
  const total = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);

  const procesarVenta = async () => {
    try {
      try { await api.get('/caja/actual'); } catch { await api.post('/caja/abrir', { caja_inicial: 0 }); }
      await api.post('/ventas/', {
        metodo_pago: metodoPago,
        detalles: carrito.map(item => ({ producto_id: item.id, cantidad: item.cantidad }))
      });
      setTicketData({ empresa: "Storefy Demo", fecha: new Date().toLocaleString(), detalles: carrito, total, metodo_pago: metodoPago });
      setCarrito([]);
      setCheckoutOpen(false);
      Swal.fire('Éxito', 'Venta registrada correctamente', 'success').then(() => setTimeout(() => window.print(), 500));
    } catch (err) {
      Swal.fire('Error', err.response?.data?.detail || 'Error al procesar la venta', 'error');
    }
  };

  return (
    <Box sx={{ height: 'calc(100vh - 120px)', display: 'flex', gap: 3 }} onClick={handleContainerClick}>
      {ticketData && <TicketPrinter data={ticketData} />}

      {/* Carrito */}
      <Paper sx={{ flex: 2, display: 'flex', flexDirection: 'column', p: 2, overflow: 'hidden' }}>
        <Box mb={2} display="flex" gap={2}>

        <Autocomplete
          freeSolo
          options={productos.map((p) => p.nombre)}
          inputValue={codigoBarras}
          onInputChange={(event, newInputValue) => setCodigoBarras(newInputValue)}
          onChange={(event, selectedValue) => {
            if (selectedValue) buscarYAgregarProducto(selectedValue);
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder="Escanee código o escriba nombre..."
              variant="outlined"
              InputProps={{
                ...params.InputProps,
                startAdornment: <Search size={20} color="#9CA3AF" style={{ marginRight: 8 }} />
              }}
            />
          )}
        />
          <Button
            variant="contained"
            onClick={() => buscarYAgregarProducto(codigoBarras)}
          >
            Agregar
          </Button>

        </Box>

        <TableContainer sx={{ flex: 1, overflowY: 'auto' }}>
          <Table stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Producto</TableCell>
                <TableCell align="center">Cant</TableCell>
                <TableCell align="right">Precio</TableCell>
                <TableCell align="right">Subtotal</TableCell>
                <TableCell align="center">Acción</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {carrito.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 6, color: 'text.secondary' }}>
                    Escanee un producto para comenzar
                  </TableCell>
                </TableRow>
              ) : carrito.map((item) => (
                <TableRow key={item.id}>
                  <TableCell sx={{ maxWidth: 220 }}>
                    <Tooltip title={item.nombre}>
                      <Typography noWrap sx={{ textOverflow: 'ellipsis', overflow: 'hidden' }}>{item.nombre}</Typography>
                    </Tooltip>
                  </TableCell>
                  <TableCell align="center">
                    <Box display="flex" alignItems="center" justifyContent="center">
                      <IconButton size="small" onClick={() => modificarCantidad(item.id, -1)}><Minus size={16} /></IconButton>
                      <Typography sx={{ mx: 1, minWidth: 20, textAlign: 'center' }}>{item.cantidad}</Typography>
                      <IconButton size="small" onClick={() => modificarCantidad(item.id, 1)}><Plus size={16} /></IconButton>
                    </Box>
                  </TableCell>
                  <TableCell align="right">{formatGs(item.precio)}</TableCell>
                  <TableCell align="right" fontWeight="bold">{formatGs(item.precio * item.cantidad)}</TableCell>
                  <TableCell align="center">
                    <IconButton color="error" onClick={() => eliminarDelCarrito(item.id)}><Trash2 size={20} /></IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Resumen */}
      <Paper sx={{ flex: 1, p: 3, bgcolor: 'primary.main', color: 'white', display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Typography variant="h5" fontWeight="bold">Resumen de Venta</Typography>
        <Box flexGrow={1}>
          <Box display="flex" justifyContent="space-between" mb={1}>
            <Typography>Subtotal</Typography>
            <Typography>{formatGs(total)}</Typography>
          </Box>
          <Divider sx={{ borderColor: 'rgba(255,255,255,0.2)', mb: 1 }} />
          <Box display="flex" justifyContent="space-between">
            <Typography variant="h4" fontWeight="bold">Total</Typography>
            <Typography variant="h4" fontWeight="bold">{formatGs(total)}</Typography>
          </Box>
        </Box>
        <Button
          variant="contained"
          color="secondary"
          size="large"
          fullWidth
          sx={{ py: 2, fontSize: '1.2rem', mt: 'auto', color: 'white' }}
          disabled={carrito.length === 0}
          onClick={() => setCheckoutOpen(true)}
        >
          COBRAR
        </Button>
      </Paper>

      {/* Checkout */}
      <Dialog open={checkoutOpen} onClose={() => setCheckoutOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 'bold' }}>Finalizar Venta - {formatGs(total)}</DialogTitle>
        <DialogContent>
          <Box my={2}>
            <FormControl fullWidth margin="normal">
              <InputLabel>Método de Pago</InputLabel>
              <Select value={metodoPago} label="Método de Pago" onChange={(e) => setMetodoPago(e.target.value)}>
                <MenuItem value="efectivo"><Box display="flex" alignItems="center" gap={1}><Banknote size={20} /> Efectivo</Box></MenuItem>
                <MenuItem value="tarjeta"><Box display="flex" alignItems="center" gap={1}><CreditCard size={20} /> Tarjeta</Box></MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button onClick={() => setCheckoutOpen(false)} color="inherit" size="large">Cancelar</Button>
          <Button onClick={procesarVenta} variant="contained" color="primary" size="large">Completar Venta</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default POS;