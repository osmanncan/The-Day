type PrivacySection = { title: string; text: string };

export const accountPrivacy: PrivacySection = {
  title: 'Hesap ve giriş',
  text: 'Kayıt ve giriş için e-posta adresin, hesap kimliğin ve varsa görünen adın Supabase Auth tarafından işlenir. Google ile giriş seçilirse Google temel profil bilgilerini ve hesap kimliğini Supabase ile paylaşır. Kayıt ve şifre kurtarma e-postaları Resend üzerinden gönderilir. Beni hatırla açıksa mobil oturum bilgisi cihazda şifreli saklanır.',
};

const subscriptionPrivacy: PrivacySection = {
  title: 'Abonelikler',
  text: 'Google Play, Premium ödemelerini işler. RevenueCat, aboneliğin doğrulanması ve geri yüklenmesi için hesap kimliğini ve mağaza işlem bilgilerini işler. Ödeme kartı bilgileri The Day ile paylaşılmaz. Abonelik doğrulama verileri yurt dışında işlenebilir.',
};

export const accountDeletion: PrivacySection = {
  title: 'Hesap ve veri silme',
  text: 'Ayarlar → Hesabın → Hesabımı sil yoluyla kalıcı silme başlatabilirsin. Yakın zamanda giriş yapmış olman gerekir. Uygulamaya erişemiyorsan hesabına kayıtlı e-posta adresinden support@example.invalid adresine “The Day hesap silme talebi” konusuyla yaz. Hesap, oturumlar ve eşitlenen takvim kayıtları etkin veritabanından silinir. Bu cihazdaki The Day kopyası temizlenir. Başka bir cihazda çevrimdışı kalan kopyayı cihazın uygulama depolama ayarlarından temizleyebilirsin.',
};

export const retention: PrivacySection = {
  title: 'Saklama ve istisnalar',
  text: 'Etkin hesap ve takvim verileri hizmeti sunmak için hesap açık kaldığı sürece saklanır. Silinen bir etkinliğin içeriği kaldırılır. Aynı içeriği çevrimdışı bir cihazın geri yüklememesi için yalnızca silmeyi eşitlemeye yarayan kayıt, hesap silinene kadar tutulur. Varsa veritabanı yedekleri kendi saklama döngüsünde sona erer. Yasal yükümlülük, uyuşmazlık veya güvenlik için zorunlu olan kayıtlar yalnızca ilgili amaç ve süreyle sınırlı tutulabilir. Google Play’deki aboneliği ayrıca yönetmen gerekir. Kaynak takvimler, galeri fotoğrafının aslı ve kendin dışa aktardığın dosyalar cihazında veya ilgili hizmette kalır.',
};

export const privacySections: PrivacySection[] = [
  subscriptionPrivacy,
  { title: 'Takvim ve tercihler', text: 'Etkinlik başlıkları, tarih ve saat bilgileri, kategoriler, notlar, tekrarlar, tamamlanma ve hatırlatma tercihleri cihazında ve Supabase’de hesabına bağlı olarak saklanır. Yeni bir cihazda aynı hesapla giriş yaptığında etkinliklerin eşitlenir. Görünüm tercihleri, widget seçimi ve bildirim izinleri cihazında tutulur.' },
  { title: 'Fotoğraf', text: 'Başlıkta kullanacağın fotoğrafı cihazının galeri seçicisinden sen seçersin. Seçim yalnızca o fotoğrafa erişim verir. Uygulama, görselin küçültülmüş bir kopyasını ve çerçeve ayarlarını cihazda saklar. Fotoğraf uygulama sunucusuna gönderilmez.' },
  { title: 'Dış takvim aktarımı', text: 'Takvim erişimini verirsen seçtiğin cihaz takvimlerini okuyabiliriz. ICS dosyasını seçersen yalnızca seçtiğin dosya okunur. Önizlemede onayladığın etkinliklerin başlığı, notu ve zamanı hesabına kopyalanıp The Day takviminle eşitlenir. Dış hizmetlerin erişim bilgileri, davetliler ve ham dosyalar hesabına eklenmez.' },
  { title: 'Bildirimler ve widget', text: 'Hatırlatıcıları açarsan cihaz, etkinlik başlığını ve zamanını yerel bildirimde kullanır. Android’de tam zamanlı hatırlatma iznini ayrıca açabilirsin. Başlık kilit ekranında cihazın bildirim ayarlarına göre görünebilir. Ana ekran widget’ı tarih, etkinlik sayısı ve tasarım renklerini gösterir.' },
  { title: 'Verilerini dışa aktarma', text: 'Ayarlar’daki Hesabın ekranından bu cihazdaki takvim ve görünüm verilerini profil bilgilerinle birlikte dışa aktarabilirsin. Etkinlikleri Takvim’den, başlık fotoğrafını Widget’larım’dan ayrı ayrı kaldırabilirsin.' },
  accountDeletion,
  retention,
];

export const kvkkSections: PrivacySection[] = [
  { title: 'Veri sorumlusu', text: 'Portföy demosu örnek verilerle çalışır.' },
  subscriptionPrivacy,
  { title: 'İşlenen veriler ve amaçları', text: 'Varsa görünen ad, e-posta ve hesap kimliği kayıt, oturum açma, doğrulama ve şifre kurtarma için işlenir. Etkinlik bilgileri planlarını göstermek, yerel hatırlatıcı oluşturmak ve aynı hesabı kullandığın cihazlar arasında takvimini eşitlemek için kullanılır. Seçtiğin fotoğraf ve görünüm tercihleri cihazındaki takvimi kişiselleştirmek için kullanılır.' },
  { title: 'Toplama yöntemi ve hukuki sebep', text: 'Bilgiler kayıt ve etkinlik formları, varsa Google ile giriş, tercih kontrolleri ve cihazın fotoğraf seçicisi üzerinden elektronik ortamda alınır. Hesap açma ve talep ettiğin takvim hizmetini sunma için gerekli veriler KVKK’nın 5. maddesinin ikinci fıkrasının (c) bendi kapsamında işlenir.' },
  { title: 'Aktarım ve saklama', text: 'Supabase hesap, oturum ve etkinlik eşitleme hizmetini sağlar. Google ile giriş seçilirse temel hesap bilgileri kimlik doğrulamada kullanılır. Resend kayıt ve şifre kurtarma e-postalarını hesabının adresine iletir. Bu hizmetler kapsamındaki veriler yurt dışında işlenebilir. Başlık fotoğrafı cihazında kalır. Silinen etkinliğin içeriği takvim tablosundan kaldırılır. Eski cihazların silinen etkinliği geri yüklemesini önlemek için hesabına bağlı etkinlik kimliği tutulur.' },
  accountDeletion,
  retention,
  { title: 'Hakların ve başvuru', text: 'KVKK’nın 11. maddesi kapsamındaki hakların için The Day hesabına kayıtlı e-posta adresinden support@example.invalid adresine yazabilirsin. Verilerinin işlenip işlenmediğini, işleme amacını, amaca uygun kullanılıp kullanılmadığını ve yurt içinde veya dışında kimlere aktarıldığını sorabilirsin. Düzeltme, koşulları oluştuğunda silme veya yok etme ve bu işlemlerin aktarım yapılan taraflara bildirilmesini talep edebilirsin. Yalnızca otomatik analiz sonucunda aleyhine bir sonuç doğmasına itiraz edebilir ve kanuna aykırı işleme nedeniyle zararının giderilmesini isteyebilirsin.' },
];
