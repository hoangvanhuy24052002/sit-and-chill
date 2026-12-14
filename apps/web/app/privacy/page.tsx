import type { Metadata } from 'next';
import type { Locale } from '@sitchill/core';
import { getT } from '@/lib/i18n/server';

export const metadata: Metadata = { title: 'Privacy policy' };

type Section = { h: string; p: string[] };

/*
 * Plain-language policy written to the principles of PIPEDA and BC PIPA, and CASL for
 * marketing email. Placeholder: have it reviewed before launch (see ASSUMPTIONS.md).
 */
const POLICY: Record<Locale, { updated: string; intro: string; sections: Section[] }> = {
  en: {
    updated: 'Last updated: December 13, 2026',
    intro:
      'SIT&Chill (“we”) runs a café in Burnaby, British Columbia. We follow Canada’s Personal Information Protection and Electronic Documents Act (PIPEDA) and BC’s Personal Information Protection Act (PIPA). We collect as little as we can.',
    sections: [
      { h: 'What we collect', p: ['To fill your order: your name (or nickname), email address for the receipt, optional phone number, what you ordered, pickup time and payment status.', 'If you create an account: your email, password (stored hashed by our authentication provider), name and language preference.', 'We never see or store your full card number. Payments are processed by Stripe.'] },
      { h: 'Why we use it', p: ['To prepare your order, show its status, send your receipt and handle refunds or questions.', 'To meet legal obligations such as tax records (kept for 6 years as required by the Canada Revenue Agency).'] },
      { h: 'Marketing email (CASL)', p: ['We only send news and offers if you tick the opt-in box. It is never pre-checked. We record when you gave consent, and every email has an unsubscribe link. Unsubscribing does not affect your orders.'] },
      { h: 'Who we share it with', p: ['Service providers who help us run the app, under contract and only for that purpose: Supabase (database and accounts), Stripe (payments), our email provider (receipts) and our hosting provider. Some may store data outside Canada (for example in the United States), where it may be accessible to local authorities.', 'We do not sell your personal information.'] },
      { h: 'How long we keep it', p: ['Order and receipt data: 6 years for tax purposes. Account data: until you delete your account. Marketing consent records: as long as you are subscribed plus 3 years.'] },
      { h: 'Your rights', p: ['You may ask to access or correct your personal information, withdraw consent, or delete your account by emailing hello@sitchill.example. We answer within 30 days.', 'If you are not satisfied, you can contact the Office of the Privacy Commissioner of Canada or the Office of the Information and Privacy Commissioner for British Columbia.'] },
      { h: 'Contact', p: ['Privacy officer, SIT&Chill, Burnaby, BC: hello@sitchill.example'] },
    ],
  },
  fr: {
    updated: 'Dernière mise à jour : 13 décembre 2026',
    intro:
      'SIT&Chill (« nous ») exploite un café à Burnaby, en Colombie-Britannique. Nous respectons la Loi sur la protection des renseignements personnels et les documents électroniques (LPRPDE) et la Personal Information Protection Act (PIPA) de la C.-B. Nous recueillons le moins de renseignements possible.',
    sections: [
      { h: 'Ce que nous recueillons', p: ['Pour préparer votre commande : votre nom (ou surnom), votre courriel pour le reçu, votre numéro de téléphone (facultatif), le contenu de la commande, l’heure de retrait et l’état du paiement.', 'Si vous créez un compte : votre courriel, votre mot de passe (haché par notre fournisseur d’authentification), votre nom et votre langue.', 'Nous ne voyons ni ne conservons jamais votre numéro de carte complet. Les paiements sont traités par Stripe.'] },
      { h: 'Pourquoi nous les utilisons', p: ['Pour préparer votre commande, afficher son état, envoyer votre reçu et traiter les remboursements ou questions.', 'Pour respecter nos obligations légales, comme les registres fiscaux (conservés 6 ans selon l’Agence du revenu du Canada).'] },
      { h: 'Courriels promotionnels (LCAP)', p: ['Nous envoyons des nouvelles et des offres seulement si vous cochez la case de consentement, jamais cochée d’avance. Nous consignons la date de votre consentement et chaque courriel contient un lien de désabonnement.'] },
      { h: 'Avec qui nous les partageons', p: ['Des fournisseurs qui nous aident à exploiter l’application, par contrat et uniquement à cette fin : Supabase (base de données et comptes), Stripe (paiements), notre fournisseur de courriel (reçus) et notre hébergeur. Certains peuvent stocker des données hors du Canada (par exemple aux États-Unis).', 'Nous ne vendons pas vos renseignements personnels.'] },
      { h: 'Durée de conservation', p: ['Commandes et reçus : 6 ans à des fins fiscales. Données de compte : jusqu’à la suppression du compte. Preuves de consentement : durée de l’abonnement plus 3 ans.'] },
      { h: 'Vos droits', p: ['Vous pouvez demander l’accès à vos renseignements, leur correction, retirer votre consentement ou supprimer votre compte en écrivant à hello@sitchill.example. Nous répondons dans un délai de 30 jours.', 'Vous pouvez aussi communiquer avec le Commissariat à la protection de la vie privée du Canada ou le commissaire à l’information et à la protection de la vie privée de la C.-B.'] },
      { h: 'Contact', p: ['Responsable de la protection des renseignements personnels, SIT&Chill, Burnaby (C.-B.) : hello@sitchill.example'] },
    ],
  },
  vi: {
    updated: 'Cập nhật lần cuối: 13 tháng 12, 2026',
    intro:
      'SIT&Chill (“chúng mình”) là quán cà phê tại Burnaby, British Columbia. Chúng mình tuân thủ luật PIPEDA của Canada và luật PIPA của BC, và chỉ thu thập thông tin ở mức tối thiểu.',
    sections: [
      { h: 'Thông tin chúng mình thu thập', p: ['Để làm món cho bạn: tên (hoặc biệt danh), email để gửi hoá đơn, số điện thoại (không bắt buộc), món đã đặt, giờ lấy món và trạng thái thanh toán.', 'Nếu bạn tạo tài khoản: email, mật khẩu (được mã hoá bởi nhà cung cấp xác thực), tên và ngôn ngữ ưa thích.', 'Chúng mình không bao giờ thấy hay lưu số thẻ đầy đủ của bạn. Thanh toán do Stripe xử lý.'] },
      { h: 'Mục đích sử dụng', p: ['Để chuẩn bị đơn hàng, hiển thị trạng thái, gửi hoá đơn và xử lý hoàn tiền hoặc thắc mắc.', 'Để đáp ứng nghĩa vụ pháp lý như hồ sơ thuế (lưu 6 năm theo yêu cầu của Cơ quan Thuế Canada).'] },
      { h: 'Email quảng cáo (CASL)', p: ['Chúng mình chỉ gửi tin tức và ưu đãi khi bạn tự đánh dấu ô đồng ý (không bao giờ đánh dấu sẵn). Mỗi email đều có liên kết huỷ đăng ký.'] },
      { h: 'Chia sẻ với ai', p: ['Các nhà cung cấp dịch vụ giúp vận hành ứng dụng, theo hợp đồng và chỉ cho mục đích đó: Supabase (cơ sở dữ liệu, tài khoản), Stripe (thanh toán), dịch vụ email (hoá đơn) và nhà cung cấp hosting. Một số có thể lưu dữ liệu ngoài Canada (ví dụ tại Hoa Kỳ).', 'Chúng mình không bán thông tin cá nhân của bạn.'] },
      { h: 'Thời gian lưu trữ', p: ['Đơn hàng và hoá đơn: 6 năm cho mục đích thuế. Dữ liệu tài khoản: đến khi bạn xoá tài khoản. Bằng chứng đồng ý nhận email: trong thời gian đăng ký cộng 3 năm.'] },
      { h: 'Quyền của bạn', p: ['Bạn có thể yêu cầu xem, sửa thông tin, rút lại sự đồng ý hoặc xoá tài khoản bằng cách email hello@sitchill.example. Chúng mình phản hồi trong vòng 30 ngày.', 'Bạn cũng có thể liên hệ Văn phòng Ủy viên Quyền riêng tư Canada hoặc Văn phòng Ủy viên Thông tin và Quyền riêng tư BC.'] },
      { h: 'Liên hệ', p: ['Người phụ trách quyền riêng tư, SIT&Chill, Burnaby, BC: hello@sitchill.example'] },
    ],
  },
};

export default async function PrivacyPage() {
  const { locale, t } = await getT();
  const policy = POLICY[locale];
  return (
    <article className="card mx-auto max-w-3xl space-y-6 p-6 sm:p-10">
      <header>
        <h1 className="text-4xl font-extrabold">{t('privacy.title')}</h1>
        <p className="text-sm text-coffee-600">{policy.updated}</p>
      </header>
      <p className="text-lg">{policy.intro}</p>
      {policy.sections.map((s) => (
        <section key={s.h} className="space-y-2">
          <h2 className="text-2xl font-bold">{s.h}</h2>
          {s.p.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </section>
      ))}
    </article>
  );
}
