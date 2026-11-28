# Intern Search

Intern Search, Codex ile yürütülen staj şirketi araştırması ve başvuru takibi için bir iş akışı. Araştırmayı Codex sohbetinde iste. Tarayıcı arayüzünde bulunan şirketleri, başvuru kanallarını ve taslakları incele.

## Çalıştırma

Depoyu indirip ZIP’i klasöre çıkar. Klasördeki `index.html` dosyasını tarayıcıda aç. Tek dosyalık sürüm oluşturmak için `python build-standalone.py` komutunu çalıştır ve üretilen `outputs/intern-search.html` dosyasını aç.

```sh
python -m http.server 8000
```

## Kullanım

1. Codex sohbetinde isteğini doğal dille yaz. Örneğin “İzmir genelinde Buca ve teknoparklar dahil yazılım, bilişim ve gömülü sistem şirketlerini araştır. Açık ilan şartı koyma.” Arayüzdeki **Codex talebini kopyala** düğmesi aynı işi içe aktarım biçimini de belirterek istemeni sağlar.
2. Codex, şirket sitelerini ve firma dizinlerini inceler. İlçeyi, şirketin çalışma alanını, yayımlanmış başvuru kanalını ve kaynak bağlantısını listeler. Proje bilgilerini veya CV’ni sohbette paylaşırsan şirkete özel gönüllü staj taslakları da isteyebilirsin.
3. Codex’in ürettiği JSON dosyasını **İçe aktar** ile aç. Taslakları düzenle, başvuru kanalını aç veya mesajı e-posta uygulamanda kullan. Bir Gmail bağlantın varsa gönderimi ayrıca Codex’e isteyebilirsin.
4. Gönderim, yanıt ve teslim durumunu güncelle. Listeyi taşımak veya yedeklemek için JSON olarak dışa aktar.

### Listeleri taşıma

- Excel’de şirket listesi olan sayfayı CSV UTF-8 olarak kaydedip içe aktar. Türkçe sütun adları `Şirket`, `İlçe / yerleşke`, `Faaliyet alanı`, `E-posta / başvuru adresi`, `Kaynak`, `Not`, `Takip durumu` ve `Şirket ölçeği` olabilir.
- Bir başvuru taslak paketi `{"drafts":[{"name":"...","to":"...","source":"...","subject":"...","body":"...","location":"..."}]}` biçimindeyse doğrudan içe aktarılabilir.
- Uygulamanın oluşturduğu JSON yedeğini yeniden içe aktarabilirsin. Aynı şirket ve yerleşke için var olan kayıt önceliklidir.

Veriler tarayıcının yerel deposunda tutulur. E-posta bağlantısı cihazındaki e-posta uygulamasını açar. Depodaki örnek kayıtlar kurgusaldır. Kişisel yedeklerini `private/` klasöründe saklayabilirsin.
