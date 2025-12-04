import express, { Application } from 'express';
import dotenv from 'dotenv';
import resourceRoutes from './routes/resource.routes';
import { errorHandler } from './middleware/errorHandler';
import './config/database'; 

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Express TypeScript CRUD API',
    version: '1.0.0',
    endpoints: {
      resources: '/api/resources'
    }
  });
});

app.use('/api/resources', resourceRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

export default app;
