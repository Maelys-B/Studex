import { transporter, MAIL_FROM } from './mailer.js'

const APP_URL = process.env.APP_URL ?? 'http://localhost:5173'

export async function sendVerificationMail(to: string, username: string, token: string) {
    const link = `${APP_URL}/verifier-email?token=${encodeURIComponent(token)}`

    await transporter.sendMail({
        from: MAIL_FROM,
        to,
        subject: 'Studex : confirme ton adresse e-mail',
        text: [
            `Salut ${username},`,
            '',
            'Pour finir ton inscription sur Studex, confirme ton adresse d’école en ouvrant ce lien :',
            link,
            '',
            'Le lien est valable 24 heures et ne sert qu’une fois.',
            'Si tu n’as pas créé de compte sur Studex, ignore ce mail : aucun compte ne sera activé.',
        ].join('\n'),
    })
}
