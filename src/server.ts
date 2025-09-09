import express from 'express';
import bodyParser from 'body-parser';
import routes from './routes';


export function createServer() {
const app = express();
app.use(bodyParser.json({ limit: '2mb' }));


app.use('/api', routes);


// simple root
app.get('/', (_, res) => res.send('table-api running'));


return app;
}