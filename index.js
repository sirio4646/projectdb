const express = require('express');
const cors = require('cors');
const {swaggerUi, swaggerSpecs} = require('./swagger');
const cookieParser = require('cookie-parser');
const apiRouter = require('./routes/api');
const sequelize = require('.config/db');
const https = require('https');
const fs = require('fs');
const app = express();

app.use(express.json());
app.use(cors({
    origin: true,
    credentials: true
}));

app.use(cookieParser());
app.use('/api/v1', apiRouter);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpecs));

const ssl_options = {
    key: fs.readFileSync('./ssl/key.pem'),
    cert: fs.readFileSync('./ssl/cert.pem')
};

sequelize.sync().then(() => {
  console.log('Database synced');
});

const port = 3000;
const secure_port = 3443;

app.listen(port, () => {
    console.log("Server listening on port" +port);
});

https.createServer(ssl_options, app).listen(secure_port, () => {
    console.log("Secure server listening on port" +secure_port);
});