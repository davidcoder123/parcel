import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import consignmentRoutes from './routes/consignmentRoutes.js';
import pricingRoutes from './routes/pricingRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  })
);
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'SwiftEx API' });
});

app.use('/api/consignments', consignmentRoutes);
app.use('/api/pricing', pricingRoutes);

// 404 for unknown API routes (must come AFTER all routes)
app.use('/api', (_req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

// Centralized error handler (must be LAST)
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate tracking ID conflict.' });
  }
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid ID format.' });
  }
  return res.status(500).json({ message: 'Internal server error.' });
});

connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`SwiftEx backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });

// import 'dotenv/config';
// import express from 'express';
// import cors from 'cors';
// import { connectDB } from './config/db.js';
// import consignmentRoutes from './routes/consignmentRoutes.js';
// import pricingRoutes from './routes/pricingRoutes.js';
// // ...
// app.use('/api/consignments', consignmentRoutes);
// app.use('/api/pricing', pricingRoutes);

// const app = express();
// const PORT = process.env.PORT || 5000;

// app.use(
//   cors({
//     origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
//   })
// );
// app.use(express.json());

// app.get('/api/health', (_req, res) => {
//   res.json({ status: 'ok', service: 'SwiftEx API' });
// });

// app.use('/api/consignments', consignmentRoutes);

// // Centralized error handler
// app.use((err, _req, res, _next) => {
//   console.error(err);
//   if (err.code === 11000) {
//     return res.status(409).json({ message: 'Duplicate tracking ID conflict.' });
//   }
//   if (err.name === 'ValidationError') {
//     return res.status(400).json({ message: err.message });
//   }
//   return res.status(500).json({ message: 'Internal server error.' });
// });

// connectDB()
//   .then(() => {
//     app.listen(PORT, () => {
//       console.log(`SwiftEx backend running on http://localhost:${PORT}`);
//     });
//   })
//   .catch((err) => {
//     console.error('Failed to start server:', err.message);
//     process.exit(1);
//   });