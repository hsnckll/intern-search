# Intern Search

Intern Search, staj için şirket araştırması, kişiselleştirilmiş e-posta taslağı ve başvuru takibini bir araya getiren bir tarayıcı uygulaması.

## Çalıştırma

Bu klasördeki `index.html` dosyasını tarayıcıda aç. İstersen Python ile yerel bir sunucu başlatıp [uygulamayı tarayıcıda açabilirsin](http://localhost:8000).

```sh
python -m http.server 8000
```

## Kullanım

1. Şehir ve çalışma alanı girerek staj ilanı veya şirket araştırması için arama aç.
2. Şirketi, iletişim kaynağını ve ilgini çeken çalışmayı kaydet. Bir listeyi JSON ya da CSV olarak da içe aktarabilirsin.
3. Kendi proje veya deneyimini yazıp taslak oluştur. Konuyu ve metni düzenledikten sonra istersen e-posta uygulamanda aç. CV’ni gönderim sırasında ekle.
4. Gönderim, yanıt ve teslim durumunu güncelle. Listeyi taşımak veya yedeklemek için JSON olarak dışa aktar.

### Listeleri taşıma

- Excel’de şirket listesi olan sayfayı CSV UTF-8 olarak kaydedip içe aktar. Türkçe sütun adları `Şirket`, `İlçe / yerleşke`, `Faaliyet alanı`, `E-posta / başvuru adresi`, `Kaynak`, `Not`, `Takip durumu` ve `Şirket ölçeği` olabilir.
- Bir başvuru taslak paketi `{"drafts":[{"name":"...","to":"...","source":"...","subject":"...","body":"...","location":"..."}]}` biçimindeyse doğrudan içe aktarılabilir.
- Uygulamanın oluşturduğu JSON yedeğini yeniden içe aktarabilirsin. Aynı şirket ve yerleşke için var olan kayıt önceliklidir.

Veriler tarayıcının yerel deposunda tutulur. Aramalar tarayıcıda arama motorunu, e-posta bağlantısı cihazındaki e-posta uygulamasını açar. Depodaki örnek kayıtlar kurgusaldır. Kişisel yedeklerini `private/` klasöründe saklayabilirsin.
