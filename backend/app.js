const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const chatRoutes = require('./routes/chatRoutes');
const port = process.env.PORT || 3000;

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api', chatRoutes);

app.listen(port, () => {
    console.log(`Server is running at port : ${port}`);
  });


