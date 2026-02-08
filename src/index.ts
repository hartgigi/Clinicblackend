import express, {
  Request,
  Response,
  NextFunction,
  Application,
} from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import webhookRoutes from './routes/webhooks';

dotenv.config();

const app: Application = express();
const PORT: number = Number(process.env.PORT) || 3000;

// =====================
// Middleware
// =====================
app.use(cors());
app.use(express.json());
app.use(express.text({ type: 'text/plain' })); // สำหรับ LINE webhook signature

// =====================
// Health check
// =====================
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

// =====================
// Webhook routes
// =====================
app.use('/webhook', webhookRoutes);

// =====================
// Global error handler
// =====================
app.use(
  (err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error('❌ Error:', err);
    res.status(500).json({ error: 'Internal Server Error' });
  }
);

// =====================
// Start server
// =====================
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Webhook endpoints:`);
  console.log(`   - POST /webhook/line`);
  console.log(`   - GET/POST /webhook/facebook`);
  console.log(`   - GET/POST /webhook/instagram`);
  console.log(`   - POST /webhook/web`);
});
