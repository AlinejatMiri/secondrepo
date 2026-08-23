import supabase from './supabase/client.js';
import express from 'express';
import bodyParser, { json } from 'body-parser';
import path from 'path'
import { fileURLToPath } from 'url';


const app = express();
const port = 3000;
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)


app.set('view engine', 'ejs')
app.set(path.join(__dirname + '/views'))
app.use(bodyParser.urlencoded({ extended: true }))


async function addCaptcha(captcha) {
    const { data, error } = await supabase.from('captchas').insert([{ catptcha_code: captcha.code, catptcha_value: captcha.value, captcha_mage: captcha.url }])
    if (error) console.log(error)
    else console.log('inserted', data)

}


async function getCaptcha() {
    const { data, error } = await supabase.from('captchas').select('*').order('created_at', { ascending: true }).maybeSingle()
    if (error) console.log(error)
    else {
        return data;
    }
}

async function getOneCaptcha() {
    const { data, error } = await supabase.from("captchas").select('*').order('created_at', { ascending: true }).limit(1).maybeSingle()
    if (error) console.log(error)
    else return data;
}

async function deleteData(id) {
    const { error } = await supabase.from('captchas').delete().eq('captcah_id', id)

    if (error) console.log(error)
    else console.log(`captcha with id of ${id} is deleted.`)

}


app.get('/', (req, res) => {
    res.send('type in url for get more captcha');
})

app.get('/allcaptcha', async (req, res) => {
    const data = await getCaptcha()
    console.log(data)
    res.render('index', { data })


})
app.get('/getOne', async (req, res) => {
    const data = await getOneCaptcha();
    res.render('index.ejs', data);
    await deleteData(data.captcah_id);
})
app.get('/add', (req, res) => {
    res.sendFile(path.join(__dirname + '/public' + '/index.html'));
})

app.post('/addCaptcha', async (req, res) => {
    console.log(req.body)
    const captcha_code = req.body.code;
    const captcha_value = req.body.value;
    const captcha_image = req.body.url
    const captcha = { code: captcha_code, value: captcha_value, url: captcha_image }
    await addCaptcha(captcha);
    res.redirect('/allcaptcha')

})


app.listen(port, () => {
    console.log(`app is running in http://localhost:${port}`)
})