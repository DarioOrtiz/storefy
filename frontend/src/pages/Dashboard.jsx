import React, { useState, useEffect } from 'react';
import { Box, Typography, Grid, Paper, CircularProgress } from '@mui/material';
import { TrendingUp, Package, ShoppingBag, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../services/api';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

const StatCard = ({ title, value, icon, color }) => (
  <Paper sx={{ p: 3, display: 'flex', alignItems: 'center', gap: 2 }}>
    <Box sx={{ bgcolor: `${color}.light`, color: `${color}.dark`, p: 2, borderRadius: 2 }}>
      {icon}
    </Box>
    <Box>
      <Typography variant="body2" color="text.secondary" fontWeight="medium">{title}</Typography>
      <Typography variant="h4" fontWeight="bold">{value}</Typography>
    </Box>
  </Paper>
);

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    ventasHoy: 0,
    productosTotales: 0,
    ventasMes: 0,
    stockBajo: 0
  });
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ventasRes, productosRes] = await Promise.all([
          api.get('/ventas/'),
          api.get('/productos/')
        ]);
        
        const ventas = ventasRes.data;
        const productos = productosRes.data;
        
        const hoy = new Date().toISOString().split('T')[0];
        
        // Stats
        const ventasHoy = ventas.filter(v => v.fecha.startsWith(hoy)).reduce((acc, curr) => acc + curr.total, 0);
        const stockBajo = productos.filter(p => p.stock <= p.stock_minimo).length;
        
        setStats({
          ventasHoy,
          productosTotales: productos.length,
          ventasMes: ventas.reduce((acc, curr) => acc + curr.total, 0), // Simplificado a total histórico por ahora
          stockBajo
        });
        
        // Chart Data (últimos 7 días - simplificado agrupando por fecha)
        const vPorFecha = {};
        ventas.forEach(v => {
          const f = v.fecha.split('T')[0];
          vPorFecha[f] = (vPorFecha[f] || 0) + v.total;
        });
        
        const data = Object.keys(vPorFecha).slice(0, 7).map(date => ({
          name: format(new Date(date), 'dd MMM', { locale: es }),
          total: vPorFecha[date]
        }));
        
        setChartData(data);
      } catch (error) {
        console.error('Error cargando dashboard', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);
    const formatGs = (value) => {
    return `₲ ${value.toLocaleString('es-PY')}`;
  };


  if (loading) return <Box display="flex" justifyContent="center" p={5}><CircularProgress /></Box>;

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" mb={3}>Resumen</Typography>
      
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Ventas del Día" value={formatGs(stats.ventasHoy)} icon={<TrendingUp size={28} />} color="secondary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Productos" value={stats.productosTotales} icon={<Package size={28} />} color="primary" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Ventas Totales" value={formatGs(stats.ventasMes)} icon={<ShoppingBag size={28} />} color="info" />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard title="Stock Bajo" value={stats.stockBajo} icon={<AlertTriangle size={28} />} color="error" />
        </Grid>
      </Grid>
      
      <Paper sx={{ p: 3, minHeight: 400 }}>
        <Typography variant="h6" fontWeight="bold" mb={3}>Ventas Recientes</Typography>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="total" fill="#4F46E5" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Paper>
    </Box>
  );
};

export default Dashboard;
