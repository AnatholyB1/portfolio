// Libellés du formulaire court, de la barre « Appeler » et du bloc de preuve Google.
// Aucun prix ni adresse : la domiciliation est interdite sur les fiches publiques.
import type { Lang } from '@/lib/translations';

export type ServiceLeadCopy = {
  heading: string;
  sub: string;
  name: string;
  email: string;
  phone: string;
  need: string;
  submit: string;
  sending: string;
  sent: string;
  error: string;
  rateLimited: string;
  privacy: string;
  privacyLink: string;
  simulator: string;
  call: string;
  callNumber: string;
  proofHeading: string;
  proofNotice: string;
  proofProfile: string;
  ratingLabel: string;
  countLabel: string;
  visitedPrefix: string;
};

export const SERVICE_LEAD_COPY: Record<Lang, ServiceLeadCopy> = {
  fr: {
    heading: 'Parlons de votre projet',
    sub: 'Réponse sous 24 h ouvrées, sans engagement.',
    name: 'Nom',
    email: 'E-mail',
    phone: 'Téléphone (facultatif)',
    need: 'Votre besoin en quelques mots',
    submit: 'Envoyer ma demande',
    sending: 'Envoi…',
    sent: 'Merci, votre demande est bien partie. Nous vous répondons sous 24 h ouvrées.',
    error: "L'envoi a échoué. Réessayez ou appelez le 06 07 18 41 33.",
    rateLimited: 'Trop de demandes en peu de temps. Réessayez dans quelques minutes ou appelez-nous.',
    privacy: 'Vos coordonnées servent uniquement à vous répondre.',
    privacyLink: 'Mentions légales',
    simulator: 'Ou estimez votre projet avec le simulateur',
    call: 'Appeler',
    callNumber: '06 07 18 41 33',
    proofHeading: 'Les avis Google de nos clients',
    proofNotice: 'Avis publiés sur Google, non vérifiés par Sèvalys. Relevé du',
    proofProfile: 'Voir la fiche Google',
    ratingLabel: 'note moyenne sur Google',
    countLabel: 'avis',
    visitedPrefix: 'visite en',
  },
  en: {
    heading: "Let's talk about your project",
    sub: 'Reply within 24 business hours, no commitment.',
    name: 'Name',
    email: 'Email',
    phone: 'Phone (optional)',
    need: 'Your need in a few words',
    submit: 'Send my request',
    sending: 'Sending…',
    sent: 'Thank you, your request has been sent. We reply within 24 business hours.',
    error: 'Sending failed. Please try again or call 06 07 18 41 33.',
    rateLimited: 'Too many requests in a short time. Try again in a few minutes or call us.',
    privacy: 'Your details are used only to reply to you.',
    privacyLink: 'Legal notice',
    simulator: 'Or estimate your project with the simulator',
    call: 'Call',
    callNumber: '06 07 18 41 33',
    proofHeading: 'They trusted us',
    proofNotice: 'Reviews published on Google, not verified by Sèvalys. Retrieved on',
    proofProfile: 'See the Google profile',
    ratingLabel: 'average rating on Google',
    countLabel: 'reviews',
    visitedPrefix: 'visited in',
  },
  th: {
    heading: 'มาคุยเรื่องโปรเจกต์ของคุณกัน',
    sub: 'ตอบกลับภายใน 24 ชั่วโมงทำการ ไม่มีข้อผูกมัด',
    name: 'ชื่อ',
    email: 'อีเมล',
    phone: 'โทรศัพท์ (ไม่บังคับ)',
    need: 'ความต้องการของคุณโดยย่อ',
    submit: 'ส่งคำขอของฉัน',
    sending: 'กำลังส่ง…',
    sent: 'ขอบคุณ ส่งคำขอของคุณเรียบร้อยแล้ว เราจะตอบกลับภายใน 24 ชั่วโมงทำการ',
    error: 'ส่งไม่สำเร็จ ลองอีกครั้งหรือโทร 06 07 18 41 33',
    rateLimited: 'มีคำขอมากเกินไปในเวลาสั้น ๆ ลองอีกครั้งในอีกสักครู่หรือโทรหาเรา',
    privacy: 'ข้อมูลติดต่อของคุณใช้เพื่อตอบกลับคุณเท่านั้น',
    privacyLink: 'ข้อกำหนดทางกฎหมาย',
    simulator: 'หรือประเมินโปรเจกต์ของคุณด้วยเครื่องมือจำลอง',
    call: 'โทร',
    callNumber: '06 07 18 41 33',
    proofHeading: 'ลูกค้าที่ไว้วางใจเรา',
    proofNotice: 'รีวิวที่เผยแพร่บน Google ไม่ได้ผ่านการตรวจสอบโดย Sèvalys ข้อมูล ณ วันที่',
    proofProfile: 'ดูหน้า Google',
    ratingLabel: 'คะแนนเฉลี่ยบน Google',
    countLabel: 'รีวิว',
    visitedPrefix: 'เข้าใช้บริการเมื่อ',
  },
};
