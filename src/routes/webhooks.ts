import { Router } from 'express';
import { handleLineWebhook } from '../webhooks/line';
import { handleFacebookWebhook } from '../webhooks/facebook';
import { handleWebChat } from '../webhooks/web';

const router = Router();

// LINE Webhook
router.post('/line', handleLineWebhook);

// Facebook Webhook
router.get('/facebook', handleFacebookWebhook);
router.post('/facebook', handleFacebookWebhook);

// Instagram Webhook (similar to Facebook)
router.get('/instagram', handleFacebookWebhook);
router.post('/instagram', handleFacebookWebhook);

// TikTok Webhook (TODO: implement)
router.post('/tiktok', (req, res) => {
  res.status(200).send('OK');
});

// Web Chat API
router.post('/web', handleWebChat);

export default router;


