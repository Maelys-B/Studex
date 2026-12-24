import { transporter, MAIL_FROM } from './mailer.js'

const APP_URL = process.env.APP_URL ?? 'http://localhost:5173'

export async function sendPasswordResetMail(to: string, username: string, token: string) {
    const link = `${APP_URL}/nouveau-mot-de-passe?token=${encodeURIComponent(token)}`

    await transporter.sendMail({
        from: MAIL_FROM,
        to,
        subject: 'Studex : choisis un nouveau mot de passe',
        text: [
            `Salut ${username},`,
            '',
            'Tu as demandé à changer ton mot de passe Studex. Choisis-en un nouveau en ouvrant ce lien :',
            link,
            '',
            'Le lien est valable 1 heure et ne sert qu’une fois. Une fois le mot de passe changé, tu seras déconnecté de tous tes appareils.',
            'Si tu n’as rien demandé, ignore ce mail : ton mot de passe ne change pas.',
        ].join('\n'),
    })
}
