# Fikirler ve açık işler

Bir fikri yapınca buradan sil.

## Henüz yapılmamış fikirler
- **Hızlı not kutusu:** Ana sayfada tek bir yazı alanı. Aklına geleni hemen yaz; sonra tek dokunuşla Hedefler'e iş olarak ya da bir projenin "nerede kaldım" notuna taşı.
- **Projeden jeton:** Projede ilerlemek de jeton kazandırsın (ör. bir kare bitince, 10 sıra örünce). Projelerim günlük ilerlemeyi zaten kaydediyor (`PM.logWork`, projenin `hist` alanı); bunu Hedefler'in jetonuna bağlamak kalıyor.
- **Enerji günlüğü:** Gün içinde enerjini 1–5 arası puanla. Birkaç hafta sonra hangi saatlerde daha verimli olduğunu göstersin, odak bloklarını o saatlere koymaya yardım etsin.
- **Odak bloğunu doğrudan başlat:** Bugün kartındaki "Odak bloğu başlat" şimdilik sadece Odak sayfasını açıyor. Odak sayfasına bloğu hemen başlatan bir giriş eklenmeli.
- **Seri ödülleri:** Denge ajanının önerisi: 7 günlük seride +25, 30 günlük seride +100 jeton (her gün bonus değil, sadece bu eşiklerde). Şimdilik seri jeton vermiyor.
- **Eski Claude verilerini taşı:** Odak (1 kayıt) ve Hafıza (11 kayıt) verileri hâlâ claude.ai'deki eski artifact'larda. Uygulamaya taşınmadı; istenirse artifact'tan dışa aktarıp yedek dosyası gibi içe alınabilir.
- **Kasabada odaya dokununca bilgi:** Şimdilik oda bilgisi sadece alttaki "Odalar" listesinde. Odaya dokununca o odanın aşaması ve son işleri açılabilir.

## Kontrol edilecekler
- Gerçek iPhone'da deneme. Şimdiye kadar sadece tarayıcının telefon boyutunda denendi.
- Pazar ya da pazartesi: Bugün kartında "Haftalık gözden geçirme zamanı" hatırlatması çıkıyor mu?
- iPhone'da yeni yeşil ikon görünüyor mu? Ana ekran ikonu eklenirken kaydedildiği için uygulamayı silip yeniden eklemek gerekebilir (veriler silinmez).
- Koyu modda kartların sert piksel gölgesi zor seçiliyor; telefonda göze nasıl geldiğine bak.
- Kasaba süslerinin dükkândaki önizlemeleri küçük; telefonda okunuyor mu?

## Bilinen sınırlar
- Sıra sayacında değişen artırma aralıkları (ör. önce 6 sırada bir, sonra 4 sırada bir) iki ayrı bölüm olarak girilmeli.
- Haftalık özette "en çok aksayan günlük hedefler", hafta ortasında eklenen hedefi de haftanın bütün günlerinden sayar.
- Projelerin günlük ilerleme kaydı 4 Aralık 2026'da başladı; öncesi özetlerde görünmez.
- Hedeflerin tamamlama geçmişi (`S.hist`) de 4 Aralık 2026'da başladı. Takvim, rozetler ve kasaba ondan önceki işleri görmez.
- Alan renkleri ana alanın listedeki sırasından gelir. Bir ana alan silinirse sonrakilerin rengi (kasabadaki ev ve çatı dahil) bir kayar.
- Takvimde bir güne dokununca, silinmiş bir iş "silinmiş iş" diye görünür; aynı iş birkaç kez yapıldıysa her biri ayrı satırdır.
