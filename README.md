# The Day

**React Native, Expo ve TypeScript ile geliştirilmiş kişiselleştirilebilir mobil takvim.**

The Day, günlük planlarla takvim tasarımını bir araya getirir. Ay, hafta ve gün görünümlerinde etkinlikleri düzenleyebilir, Keşfet’te hazır tasarımlara göz atabilir ve beğendiğin tasarımları koleksiyonuna ekleyebilirsin.

<p>
  <img src="gorseller/01_takvim.png" width="240" alt="The Day aylık takvimi ve günlük etkinlikler">
  <img src="gorseller/03_tasarimlar.png" width="240" alt="The Day Keşfet ekranındaki widget tasarımları">
</p>

## Neler yapılabilir?

- Etkinlik oluşturma, arama, tekrar ve tamamlanma takibi.
- 250 tasarımdan oluşan galeri, kayıtlı koleksiyon ve küçük, orta veya büyük widget önizlemeleri.
- Takvim başlığına fotoğraf ekleme, konumlandırma ve kırpma.
- Cihaz takviminden veya ICS dosyasından tek seferlik aktarım.

[Beş ekran görüntüsünün tamamı](gorseller/)

## Yerel demo

Node.js ve npm ile:

```sh
cd uygulama
npm ci
npm run web
```

Yerel demo örnek etkinliklerle çalışır ve hesap gerektirmez. Gerçek cihaz hatırlatıcıları, ana ekran widget’ı ve mağaza işlemleri mobil geliştirme derlemesi gerektirir. Bu proje Play Store’da yayımlanmamıştır.

## Kaynak kod

| Yol | İçerik |
| --- | --- |
| [uygulama/src/app](uygulama/src/app) | Expo Router ekranları ve gezinme |
| [uygulama/src/features](uygulama/src/features) | Takvim, tasarım galerisi, hesap ve diğer özellikler |
| [uygulama/modules/day-widget](uygulama/modules/day-widget) | Android ana ekran widget’ı |
| [uygulama/supabase](uygulama/supabase) | Hesap bazlı veri erişimi, takvim eşitleme şeması ve sunucu fonksiyonu |

Etkinlik eşitlemesi hesap bazında sınırlandırılır. Fotoğraf ve görünüm tercihleri cihazda saklanır. Entegrasyonları kendi geliştirme ortamında denemek için [boş ortam değişkeni şablonunu](uygulama/.env.example) kullanabilirsin.

Tanıtımdaki örnek fotoğraf Barnabas Davoti’ye aittir. [Fotoğraf ve lisans bilgisi](https://unsplash.com/photos/fog-blankets-a-forest-bordering-a-lake-_0gJjCAbyUI)
