import type { Category, WidgetSize } from '../types';

type CatalogEntry = readonly [
  id: string, style: string, name: string, category: Category, premium: boolean,
  background: string, foreground: string, accent: string, description: string,
];

// This order is also used for the assigned editorial slots.
const catalog = [
  ['siyanotip', 'cyanotype', 'Siyanotip', 'Nature', true, '#173758', '#EFF5E9', '#85B4CF', 'Beyaz bitki izlerinin arasına yerleşen serin mavi bir tarih.'],
  ['geometrik-afis', 'bauhausPrint', 'Geometrik afiş', 'Editorial', false, '#F4E6CA', '#292731', '#D75541', 'Bir daire, çizgili bir dikdörtgen ve güçlü rakamlarla kurulan tipografik afiş.'],
  ['kapali-zarf', 'envelopeDate', 'Kapalı zarf', 'Pastel', false, '#ECE4F0', '#483653', '#C5AFCE', 'Bir mektup zarfından çıkan kartta bugünün tarihi.'],
  ['delikli-kart', 'punchClock', 'Delikli kart', 'Retro', true, '#E4D3AD', '#44382D', '#B78862', 'Gün numarasının deliklerle kodlandığı eski bir arşiv kartı.'],
  ['sinema-panosu', 'marqueeDate', 'Sinema panosu', 'Retro', true, '#35282F', '#FFF1D3', '#E9B869', 'Işıklı pano çerçevesi, tarih ve siyah harf şeritleri.'],
  ['pirinc-levha', 'brassPlaque', 'Pirinç levha', 'Monochrome', true, '#312C27', '#F5DE9E', '#A78750', 'Dört perçinle tutturulmuş bir levhada oyma yazıyı andıran tarih.'],
  ['pencere-isigi', 'windowLight', 'Pencere ışığı', 'Pastel', false, '#F5EBDD', '#48414B', '#D9C4AF', 'Pencere gölgesinin çizdiği dört açık alan ve köşede bugünün tarihi.'],
  ['halkali-defter', 'looseLeaf', 'Halkalı defter', 'Editorial', false, '#E8EDE6', '#314740', '#ABC0AE', 'Cilt halkaları ve çizgili kâğıt üzerinde sade bir defter tarihi.'],
  ['kutuphane-karti', 'libraryCard', 'Kütüphane kartı', 'Retro', false, '#F3E7CA', '#564038', '#BB786A', 'Daktilo satırlarını andıran fişte gün, ay ve yıl ayrı kaydedilir.'],
  ['teknik-cizim', 'blueprint', 'Teknik çizim', 'Dark', true, '#24405A', '#EFF5EA', '#719EB6', 'Ölçü çizgileri ve referans noktaları bugünün rakamını çerçeveler.'],
  ['yirtilmis-afis', 'tornPoster', 'Yırtılmış afiş', 'Editorial', true, '#ECDECF', '#47252D', '#CA797E', 'Kenarları yırtık iki kâğıdın birleşiminde gün ve ay.'],
  ['dokuma', 'woven', 'Dokuma', 'Nature', true, '#EAD9C2', '#3C4133', '#A77359', 'İç içe geçen dokuma şeritleri, tarih için sakin bir alan bırakır.'],
  ['tutulma', 'eclipse', 'Tutulma', 'Dark', true, '#22252F', '#F7E2BE', '#D49165', 'Üst üste binen iki dairenin çevrelediği gece tonlarında tarih.'],
  ['kibrit-kutusu', 'matchbox', 'Kibrit kutusu', 'Retro', false, '#E8D6B9', '#473631', '#B55C4D', 'Eski kibrit kutusu etiketi, sürgü ve renkli tarih tipografisi.'],
  ['yayin-saati', 'broadcast', 'Yayın saati', 'Dark', false, '#1F3430', '#ECF2D8', '#8FBEA3', 'Geometrik test yayını, satır çizgileri ve yayın panosu gibi bir tarih.'],
  ['devre', 'circuitBoard', 'Devre', 'Dark', true, '#203E3B', '#E6ECCC', '#8BC6A6', 'Günün tarihi, yeşil devre yolları ile çevrili bir yongaya yerleşir.'],
  ['ucurtma', 'paperKite', 'Uçurtma', 'Pastel', false, '#E7EFF2', '#304A56', '#E7AE94', 'Gökyüzünde renkli bir kâğıt uçurtma ve yanında bugünün tarihi.'],
  ['cumartesi-pazar', 'weekendPair', 'Cumartesi / Pazar', 'Pastel', false, '#F5E6EA', '#49323D', '#E5B8C9', 'Bu haftanın cumartesi ve pazar tarihleri, iki ayrı sayfada.'],
  ['sonraki-pazartesi', 'nextMonday', 'Sonraki pazartesi', 'Minimal', false, '#E5EDDB', '#32462C', '#BBCBAA', 'Pazartesinin tarihini ve bugünden kaç gün uzakta olduğunu gösterir.'],
  ['ayin-haftalari', 'monthWeeks', 'Ayın haftaları', 'Monochrome', false, '#EDEBE6', '#2E3135', '#B7BFBE', 'Ayı hafta satırlarına ayırır ve tarihin bulunduğu satırı işaretler.'],
  ['ayin-kacinci-gunu', 'weekdayOrdinal', 'Ayın kaçıncı günü', 'Editorial', false, '#E9DFD0', '#44362F', '#BB9D7C', 'İçinde bulunduğun haftanın gününün bu ay kaçıncı kez geldiğini gösterir.'],
  ['son-cuma', 'fridayMark', 'Son cuma', 'Retro', false, '#F1DDCE', '#4C2E2B', '#CE8F70', 'Bu ayın son cuma gününü bilet zımbasına benzer bir işaretle gösterir.'],
  ['yeni-ayin-ilk-gunu', 'monthStart', 'Yeni ayın ilk günü', 'Minimal', false, '#E7E6F1', '#3B3A55', '#B7B4D3', 'Bir sonraki ayın ilk tarihini ve haftanın hangi gününe geldiğini gösterir.'],
  ['iki-yari', 'halfYear', 'İki yarı', 'Monochrome', false, '#E6E6DE', '#343931', '#BBC5AD', 'Yılın iki yarısını ay gruplarına ayırır ve içinde bulunduğun ayı işaretler.'],
  ['yil-koprusu', 'yearPair', 'Yıl köprüsü', 'Editorial', true, '#DEDDE9', '#383347', '#BAABD0', 'Bu yıl ve gelecek yıl iki sütunda, takvim geçişi aradaki kemerde.'],
  ['yedi-gun-once', 'sevenBack', 'Yedi gün önce', 'Retro', false, '#F3DFB8', '#513C29', '#CC9D61', 'Bugünün ve tam bir hafta önceki günün tarihini analog bir karşılaştırmada gösterir.'],
  ['ayin-dengesi', 'dayBalance', 'Ayın dengesi', 'Minimal', true, '#DCEAE7', '#234947', '#9BC3B7', 'Ayın geçen ve kalan günleri, ortadaki tarih çizgisinin iki yanında dengelenir.'],
  ['on-yil', 'decadeTrack', 'On yıl', 'Monochrome', true, '#E9E7E2', '#2F3239', '#AEB6C6', 'On yıllık tarih dizisinde mevcut yılın konumunu işaretler.'],
  ['ayin-ortasi', 'monthCenter', 'Ayın ortası', 'Pastel', false, '#F2E3EA', '#562E47', '#E1B0CC', 'Ay ortası çizgisinde bugünün önde mi geride mi olduğunu gösterir.'],
  ['bes-isareti', 'workWeek', 'Beş işaret', 'Minimal', false, '#E8EADB', '#3C452E', '#B9C88B', 'Pazartesiden cumaya beş geniş işaret. Hafta sonuna ulaşıldığında ayrı renk görünür.'],
  ['hafta-araligi', 'weekRange', 'Hafta aralığı', 'Editorial', false, '#E9E1D7', '#413732', '#C3A690', 'Bu haftanın pazartesi ve pazar tarihlerini ay değişirken de açıkça gösterir.'],
  ['takvim-makasi', 'daysInYear', 'Takvim makası', 'Monochrome', true, '#E8EDF0', '#2C3C49', '#A8C2CC', 'Şubat iki farklı kâğıt büyüklüğünde görünür. Yıl artık yılsa 29. gün de yerini alır.'],
  ['gelecek-uc-hafta', 'futureDates', 'Gelecek üç hafta', 'Editorial', false, '#EAEADB', '#3F4A32', '#C5CE9E', 'Bugünden bir, iki ve üç hafta sonraki tarihleri ayrı kartlarda gösterir.'],
  ['deri-etiket', 'leatherTag', 'Deri etiket', 'Retro', true, '#EBDECF', '#4C3730', '#B78367', 'Dikişli bir seyahat etiketinde iri tarih ve küçük bir haftanın günü.'],
  ['renk-ufku', 'colorHorizon', 'Renk ufku', 'Pastel', false, '#F4E4D8', '#4E3C55', '#D5A8AE', 'Birbiri üstüne uzanan yatay renk alanlarında yaşayan tarih.'],
  ['murekkep-damlasi', 'inkSpill', 'Mürekkep damlası', 'Editorial', true, '#E5E7E0', '#233B44', '#A3BBC0', 'Mürekkep lekesi ve zarif büyük rakamı birleştiren kâğıt yüzey.'],
  ['es-yukselti', 'topographic', 'Eş yükselti', 'Nature', true, '#215247', '#F3EED5', '#A7CAA4', 'İç içe harita çizgileri ve küçük bir konum etiketiyle bugünün tarihi.'],
  ['porselen-desen', 'mosaicDisc', 'Porselen desen', 'Nature', true, '#EAF0EA', '#284E47', '#9FC7B7', 'Yuvarlak porselen yüzeyindeki düzenli desenin ortasına yerleşen gün.'],
  ['kar-izleri', 'snowTracks', 'Kar izleri', 'Nature', false, '#ECF1F5', '#364F67', '#AABFD4', 'Karlı zeminde birbirini izleyen ayak izleri ve sade bir tarih.'],
  ['kagit-fener', 'paperLantern', 'Kâğıt fener', 'Nature', true, '#392A32', '#F8E8BD', '#C66F62', 'Çizgili kâğıt fenerin aydınlattığı sıcak akşam tarihi.'],
  ['prizma', 'prism', 'Prizma', 'Pastel', true, '#EAE2F0', '#46354F', '#B6A3CC', 'Saydam renk yüzeylerinin kırıldığı bir prizmanın yanında tarih.'],
  ['ahsap-damar', 'woodgrain', 'Ahşap damar', 'Nature', true, '#E7D7C0', '#523E32', '#AB7F63', 'Ahşap çizgileri ve mühür gibi basılmış tarih plakası.'],
  ['porte', 'musicStaff', 'Porte', 'Monochrome', false, '#EFECE3', '#2F373A', '#96A69B', 'Beş porte çizgisi üzerinde günü işaretleyen bir nota biçimi.'],
  ['raptiye', 'pinboard', 'Raptiye', 'Pastel', false, '#E8DFCD', '#493D33', '#BA725E', 'Mantar panoya tutturulmuş eğik renkli notlar üzerinde tarih.'],
  ['kumpas', 'dialCaliper', 'Kumpas', 'Monochrome', true, '#E1E7E9', '#263F4B', '#87A7B3', 'Ölçü çizelgesi, bugünün ay içindeki konumunu bir göstergeyle işaretler.'],
  ['ayna-tarihi', 'mirrorDate', 'Ayna tarihi', 'Dark', true, '#2D273A', '#F3E8F4', '#BD9CBF', 'İkiye bölünmüş, yansımayı andıran yüzeyin iki tarafında gün ve ay.'],
  ['plankare', 'floorPlan', 'Plan kare', 'Editorial', true, '#ECE2D0', '#453D36', '#B7A08A', 'Oda planını andıran çizgiler, ayı ve tarihi kendi alanlarına yerleştirir.'],
  ['haftanin-yuku', 'weekLoad', 'Haftanın yükü', 'Dark', true, '#27334A', '#EEF1EB', '#B6D398', 'Bu haftanın etkinlik sayılarını sütunların yüksekliğiyle karşılaştırır.'],
  ['siradaki-plan', 'nextAgenda', 'Sıradaki plan', 'Editorial', false, '#E9E5DA', '#343D36', '#A6BEA7', 'Bugünün saat sırasındaki iki etkinliğini ve başlama saatlerini gösterir.'],
  ['kategori-seridi', 'categoryStack', 'Kategori şeridi', 'Pastel', true, '#F0E7EE', '#493549', '#D8BDCD', 'Bugünün etkinliklerini kategorilere göre sayar ve en yoğun üç grubu gösterir.'],
] as const satisfies readonly CatalogEntry[];

export type GalleryStyle = (typeof catalog)[number][1];

export const galleryTemplates = catalog.map(([id, style, name, category, premium, background, foreground, accent, description]) => ({
  id, style, name, category, premium, background, foreground, accent, description,
  sizes: ['Küçük', 'Orta', 'Büyük'] satisfies WidgetSize[],
}));
