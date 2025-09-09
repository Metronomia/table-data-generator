import { createServer } from './server';
import { ensureData } from './generator';


const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;


async function boot() {
// ensure db and data
await ensureData();


const app = createServer();
app.listen(PORT,"0.0.0.0", () => console.log(`Listening on ${PORT}`));
}


boot().catch(err => {
console.error(err);
process.exit(1);
});