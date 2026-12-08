import { useMemo, useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Chip,
  Container,
  CssBaseline,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ThemeProvider,
  Typography,
  createTheme,
} from "@mui/material";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import PeopleIcon from "@mui/icons-material/People";
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ORDERS_DATA } from "./data/ordersData";

const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#38bdf8" },
    secondary: { main: "#a855f7" },
    background: {
      default: "#0b1120",
      paper: "#111827",
    },
  },
  shape: { borderRadius: 12 },
});

const STATUS_CONFIG = {
  Completed: { color: "success", hex: "#22c55e" },
  Processing: { color: "info", hex: "#38bdf8" },
  Pending: { color: "warning", hex: "#f59e0b" },
  Cancelled: { color: "error", hex: "#ef4444" },
};

const REFERENCE_DATE = new Date("2026-12-08T23:59:59");

function isWithinRange(dateStr, range) {
  if (range === "all") return true;
  const orderDate = new Date(`${dateStr}T12:00:00`);
  const diffDays = (REFERENCE_DATE - orderDate) / (1000 * 60 * 60 * 24);
  if (range === "7d") return diffDays <= 7;
  if (range === "14d") return diffDays <= 14;
  if (range === "30d") return diffDays <= 30;
  return true;
}

export default function App() {
  const [dateRange, setDateRange] = useState("all");
  const [category, setCategory] = useState("All");
  const [status, setStatus] = useState("All");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(ORDERS_DATA.map((o) => o.category)));
    return ["All", ...unique];
  }, []);

  const filteredOrders = useMemo(() => {
    return ORDERS_DATA.filter((order) => {
      const matchDate = isWithinRange(order.date, dateRange);
      const matchCategory = category === "All" || order.category === category;
      const matchStatus = status === "All" || order.status === status;
      return matchDate && matchCategory && matchStatus;
    });
  }, [dateRange, category, status]);

  const kpis = useMemo(() => {
    const nonCancelled = filteredOrders.filter((o) => o.status !== "Cancelled");
    const revenue = nonCancelled.reduce((sum, o) => sum + o.amount, 0);
    const sales = nonCancelled.reduce((sum, o) => sum + o.units, 0);
    const ordersCount = filteredOrders.length;
    const uniqueCustomers = new Set(filteredOrders.map((o) => o.customer)).size;
    return { revenue, sales, ordersCount, uniqueCustomers };
  }, [filteredOrders]);

  const trendData = useMemo(() => {
    const grouped = new Map();
    const sorted = [...filteredOrders].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    for (const order of sorted) {
      const current = grouped.get(order.date) || {
        date: order.date,
        revenue: 0,
        sales: 0,
      };
      if (order.status !== "Cancelled") {
        current.revenue += order.amount;
        current.sales += order.units;
      }
      grouped.set(order.date, current);
    }
    return Array.from(grouped.values());
  }, [filteredOrders]);

  const statusBreakdown = useMemo(() => {
    return Object.keys(STATUS_CONFIG).map((st) => ({
      name: st,
      value: filteredOrders.filter((o) => o.status === st).length,
      color: STATUS_CONFIG[st].hex,
    }));
  }, [filteredOrders]);

  const kpiCards = [
    {
      label: "Revenue",
      value: `₹${kpis.revenue.toLocaleString("en-IN")}`,
      icon: <AttachMoneyIcon color="success" />,
    },
    {
      label: "Sales (Units)",
      value: kpis.sales.toLocaleString("en-IN"),
      icon: <ShoppingBagIcon color="info" />,
    },
    {
      label: "Orders",
      value: kpis.ordersCount.toLocaleString("en-IN"),
      icon: <ReceiptLongIcon color="warning" />,
    },
    {
      label: "Customers",
      value: kpis.uniqueCustomers.toLocaleString("en-IN"),
      icon: <PeopleIcon color="secondary" />,
    },
  ];

  return (
    <ThemeProvider theme={darkTheme}>
      <CssBaseline />
      <Box sx={{ minHeight: "100vh", py: 4 }}>
        <Container maxWidth="xl">
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={2}
            sx={{ mb: 3 }}
          >
            <Box>
              <Typography variant="h4" fontWeight={700}>
                Order Management Analytics
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Real-time revenue, sales trends, order statuses, and recent orders
              </Typography>
            </Box>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              {Object.entries(STATUS_CONFIG).map(([label, cfg]) => (
                <Chip
                  key={label}
                  label={label}
                  color={cfg.color}
                  size="small"
                  variant="outlined"
                />
              ))}
            </Stack>
          </Stack>

          {/* Filters */}
          <Paper sx={{ p: 2, mb: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth size="small">
                  <InputLabel id="date-range-label">Date Range</InputLabel>
                  <Select
                    labelId="date-range-label"
                    value={dateRange}
                    label="Date Range"
                    onChange={(e) => setDateRange(e.target.value)}
                  >
                    <MenuItem value="all">All Dates</MenuItem>
                    <MenuItem value="7d">Last 7 Days</MenuItem>
                    <MenuItem value="14d">Last 14 Days</MenuItem>
                    <MenuItem value="30d">Last 30 Days</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={4}>
                <FormControl fullWidth size="small">
                  <InputLabel id="category-label">Category</InputLabel>
                  <Select
                    labelId="category-label"
                    value={category}
                    label="Category"
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {categories.map((cat) => (
                      <MenuItem key={cat} value={cat}>
                        {cat}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={4}>
                <FormControl fullWidth size="small">
                  <InputLabel id="status-label">Status</InputLabel>
                  <Select
                    labelId="status-label"
                    value={status}
                    label="Status"
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <MenuItem value="All">All Statuses</MenuItem>
                    <MenuItem value="Completed">Completed</MenuItem>
                    <MenuItem value="Processing">Processing</MenuItem>
                    <MenuItem value="Pending">Pending</MenuItem>
                    <MenuItem value="Cancelled">Cancelled</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Paper>

          {/* KPI Widgets */}
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            {kpiCards.map((item) => (
              <Grid item xs={12} sm={6} md={3} key={item.label}>
                <Card elevation={2}>
                  <CardContent>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                    >
                      <Typography variant="subtitle2" color="text.secondary">
                        {item.label}
                      </Typography>
                      {item.icon}
                    </Stack>
                    <Typography variant="h5" fontWeight={700} sx={{ mt: 1 }}>
                      {item.value}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Charts */}
          <Grid container spacing={2.5} sx={{ mb: 3 }}>
            <Grid item xs={12} lg={8}>
              <Paper sx={{ p: 2.5, height: 360 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Revenue & Sales Trend
                </Typography>
                <ResponsiveContainer width="100%" height="88%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                    <YAxis yAxisId="left" stroke="#38bdf8" fontSize={12} />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      stroke="#a855f7"
                      fontSize={12}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderColor: "#334155",
                      }}
                    />
                    <Legend />
                    <Line
                      yAxisId="left"
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue (₹)"
                      stroke="#38bdf8"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="sales"
                      name="Sales (Units)"
                      stroke="#a855f7"
                      strokeWidth={2.5}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>

            <Grid item xs={12} lg={4}>
              <Paper sx={{ p: 2.5, height: 360 }}>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  Order Status Breakdown
                </Typography>
                <ResponsiveContainer width="100%" height="88%">
                  <PieChart>
                    <Pie
                      data={statusBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="48%"
                      innerRadius={52}
                      outerRadius={84}
                      paddingAngle={3}
                    >
                      {statusBreakdown.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderColor: "#334155",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Paper>
            </Grid>
          </Grid>

          {/* Recent Orders Table */}
          <Paper sx={{ p: 2.5 }}>
            <Typography variant="h6" fontWeight={600} gutterBottom>
              Recent Orders ({filteredOrders.length})
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Order ID</TableCell>
                    <TableCell>Customer</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell align="right">Units</TableCell>
                    <TableCell align="right">Amount (₹)</TableCell>
                    <TableCell>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                        No orders match the selected filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredOrders.map((order) => (
                      <TableRow key={order.id} hover>
                        <TableCell>{order.id}</TableCell>
                        <TableCell>{order.customer}</TableCell>
                        <TableCell>{order.category}</TableCell>
                        <TableCell>{order.date}</TableCell>
                        <TableCell align="right">{order.units}</TableCell>
                        <TableCell align="right">
                          ₹{order.amount.toLocaleString("en-IN")}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={order.status}
                            color={STATUS_CONFIG[order.status].color}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Container>
      </Box>
    </ThemeProvider>
  );
}