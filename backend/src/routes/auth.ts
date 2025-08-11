import { Router } from 'express';

const router = Router();

router.get('/test-auth', (req, res) => {
  console.log('AUTH TEST ROUTE HIT!');
  res.json({ message: 'Auth routes working!' });
});

router.get('/slack/callback', (req, res) => {
  console.log('CALLBACK ROUTE HIT!');
  console.log('Query:', req.query);
  res.json({ message: 'Callback received', query: req.query });
});

export default router;
