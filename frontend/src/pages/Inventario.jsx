import React, { useState, useEffect } from 'react';
import { 
  Box, Typography, Button, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, IconButton, Dialog, DialogTitle, DialogContent, 
  DialogActions, TextField, Chip 
} from '@mui/material';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import api from '../services/api';
import Swal from 'sweetalert2';
import { formatGs } from '../utils/format';

const Inventario = () => {
  const [productos, setProductos] = useState([]);
  const [openForm, setOpenForm] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '', codigo_barras: '', precio: '', stock: '', stock_minimo: '5'
  });
  const [editId, setEditId] = useState(null);

  const fetchProductos = async () => {
    try {
      const res = await api.get('/productos/');
      setProductos(res.data);
    } catch (error) {
      console.error('Error cargando productos', error);
    }
  };


  useEffect(() => {
    const fetchData = async () => {
      await fetchProductos();
    };
    fetchData();
  }, []);

  const handleOpen = (prod = null) => {
    if (prod) {
      setFormData({
        nombre: prod.nombre,
        codigo_barras: prod.codigo_barras,
        precio: prod.precio,
        stock: prod.stock,
        stock_minimo: prod.stock_minimo
      });
      setEditId(prod.id);
    } else {
      setFormData({ nombre: '', codigo_barras: '', precio: '', stock: '', stock_minimo: '5' });
      setEditId(null);
    }
    setOpenForm(true);
  };

  const handleClose = () => setOpenForm(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        precio: parseFloat(formData.precio),
        stock: parseFloat(formData.stock),
        stock_minimo: parseFloat(formData.stock_minimo)
      };

      if (editId) {
        await api.put(`/productos/${editId}`, payload);
        Swal.fire('Actualizado', 'Producto actualizado', 'success');
      } else {
        await api.post('/productos/', payload);
        Swal.fire('Creado', 'Producto agregado', 'success');
      }
      handleClose();
      fetchProductos();
    } catch (error) {
      Swal.fire('Error', error.response?.data?.detail || 'Error al guardar', 'error');
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: '¿Seguro?',
      text: "El producto se marcará como inactivo",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Sí, eliminar'
    });

    if (result.isConfirmed) {
      try {
        await api.delete(`/productos/${id}`);
        Swal.fire('Eliminado', 'Producto eliminado', 'success');
        fetchProductos();
      } catch (error) {
        console.error('Error cargando productos', error);
      }
    }
  };
  

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">Inventario</Typography>
        <Button 
          variant="contained" 
          startIcon={<Plus size={20} />} 
          onClick={() => handleOpen()}
        >
          Nuevo Producto
        </Button>
      </Box>

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Código</TableCell>
                <TableCell>Nombre</TableCell>
                <TableCell align="right">Precio</TableCell>
                <TableCell align="right">Stock</TableCell>
                <TableCell align="center">Estado</TableCell>
                <TableCell align="center">Acciones</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {productos.map((prod) => (
                <TableRow key={prod.id}>
                  <TableCell>{prod.codigo_barras || '-'}</TableCell>
                  <TableCell>{prod.nombre}</TableCell>
                  <TableCell align="right">{formatGs(prod.precio)}</TableCell>
                  <TableCell align="right">
                    <Typography color={prod.stock <= prod.stock_minimo ? 'error' : 'inherit'} fontWeight={prod.stock <= prod.stock_minimo ? 'bold' : 'normal'}>
                      {prod.stock}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    {prod.activo ? (
                      <Chip label="Activo" color="success" size="small" />
                    ) : (
                      <Chip label="Inactivo" color="default" size="small" />
                    )}
                  </TableCell>
                  <TableCell align="center">
                    <IconButton size="small" color="primary" onClick={() => handleOpen(prod)}>
                      <Edit2 size={18} />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(prod.id)}>
                      <Trash2 size={18} />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
              {productos.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                    No hay productos registrados
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={openForm} onClose={handleClose} maxWidth="sm" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle
            sx={{
              color: '#007acc',  
              fontWeight: 700,
              fontSize: '1.25rem',
              mb: 2           
            }}
          >
            {editId ? 'Editar Producto' : 'Nuevo Producto'}
          </DialogTitle>

        <DialogContent>
          <Box
            display="grid"
            gap={3}
            mt={1}
            sx={{
              '& .MuiTextField-root': {
                mb: 2,
              },
            }}
          >
            <TextField
              label="Código de Barras"
              value={formData.codigo_barras}
              onChange={e => setFormData({ ...formData, codigo_barras: e.target.value })}
              fullWidth
              sx={{
                marginTop: '10px',
                textAlign: 'center', 
              }}
            />
            <TextField
              label="Nombre de Producto"
              fullWidth
              required
              value={formData.nombre}
              onChange={e => setFormData({ ...formData, nombre: e.target.value })}
            />
            <Box
              display="grid"
              gridTemplateColumns="1fr 1fr"
              columnGap={2}
              rowGap={3}
            >
              <TextField
                label="Precio de Venta"
                type="number"
                step="0.01"
                required
                value={formData.precio}
                onChange={e => setFormData({ ...formData, precio: e.target.value })}
              />
              <TextField
                label="Stock Actual"
                type="number"
                step="0.01"
                required
                value={formData.stock}
                onChange={e => setFormData({ ...formData, stock: e.target.value })}
              />
            </Box>
          </Box>
        </DialogContent>

        <DialogActions sx={{ p: 3 }}>
          <Button onClick={handleClose}>Cancelar</Button>
          <Button type="submit" variant="contained">
            Guardar
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  </Box>
  );
};

export default Inventario;
