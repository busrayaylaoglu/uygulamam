# Uygulamam: çalışma kuralları

Yapılmamış fikirler, kontrol edilecekler ve bilinen sınırlar: `FIKIRLER.md`.

Bu klasörde aynı anda birden fazla sohbet çalışabilir. Birbirinin işini bozmamak için:

## Ayrı kopyada çalış
- Ana klasörde (`D:\BenimUygulamam`, dal `main`) doğrudan dosya değiştirme. Her iş kendi ayrı kopyasında (git worktree, `.claude/worktrees/` altında) ve kendi dalında yapılır.
- Ana klasör sadece birleştirmeleri alır. Bu yüzden ana klasörde kaydedilmemiş değişiklik bırakma.
- Kendi kopyanı başka bir porttan önizle; `8000` ana klasörün sunucusudur. Önizleme için `.claude/launch.json`'a eklediğin geçici satırı kaydetme.

## Kendi işini kendin birleştir
1. Önce `main`'in son hâlini kendi dalına al (`git merge main`).
2. Çakışma varsa iki tarafı da koruyarak çöz: başka bir sohbetin eklediği satırı silme, kendi değişikliğini onun yapısına uydur (ör. ana sayfa tasarımı değiştiyse yeni öğeni o tasarıma göre ekle).
3. Bütün testleri çalıştır: her `*.test.js` dosyası için `node <dosya>`. Hepsi geçmeli.
4. Kullanıcıya sor; onay gelince `main`'e birleştir (`git merge --ff-only <dal>` ana klasörde).
5. Birleşen kopyayı ve dalını sil.
6. GitHub'a göndermeden (`git push`) önce kullanıcıya ayrıca sor. `main`'e birleştirme onayı göndermeyi kapsamaz. Telefondaki uygulama GitHub'daki hâli gösterdiği için birleştirince "GitHub'a da göndereyim mi?" diye sor.
7. GitHub'a gönderdikten sonra şunu hatırlat: "Uygulamayı ana ekrandan silip yeniden eklemek istersen önce ana sayfadaki Yedekle ile yedek al; iPhone'da uygulama silinince verileri de silinir. Yeniden ekleyince Geri yükle ile yedeği seç." Yeni sürümü görmek için silip eklemek gerekmez; uygulamayı kapatıp açmak yeter.

## Dokunma
- Başka bir sohbetin dalına ya da ayrı kopyasına dokunma, onun yerine birleştirme yapma.
