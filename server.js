import 'dotenv/config';
import app from './src/app.js';

const port = Number(process.env.PORT) || 3000;

app.listen(port, () => {
  console.log(`Student Management API is running on port ${port}`);
});
