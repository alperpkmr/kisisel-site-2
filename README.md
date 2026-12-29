# Kişisel Site 2 — Alper Pekdemir

Sıfırdan saf **HTML5**, **CSS3** ve **Vanilla JavaScript** ile (harici kütüphane veya derleme adımı olmadan) hazırlanmış modern, etkileşimli kişisel web sitesi.

🔗 **Canlı Site:** https://alperpkmr.github.io/kisisel-site-2/  
📦 **İlk Sürüm (v1):** https://alperpkmr.github.io/kisisel-site/

## Öne Çıkan Özellikler
- **Karanlık & Aydınlık Tema:** CSS değişkenleri ile tam tema desteği, `localStorage` kalıcılığı ve sistem teması uyumu.
- **3B Parçacık Küresi:** Fareye göre eğilen, yörünge halkaları ve uydularla dönen, yüksek DPI destekli ve ekran dışında duraklayan Canvas küresi.
- **Bento Grid & Işık Takibi:** Fare imlecini takip eden kenarlık ve yüzey ışıltı efektine sahip yetenek kartları.
- **Canlı GitHub Entegrasyonu:** GitHub REST API üzerinden profil istatistikleri ve en güncel repoların otomatik listelenmesi.
- **Etkileşimli Terminal:** `help`, `neofetch`, `hakkimda`, `projeler`, `tema`, `tarih`, `sudo` gibi komutlar, ↑/↓ geçmişi ve `Tab` tamamlama.
- **Kaydırma Deneyimi:** Okuma ilerleme çubuğu, kaydırma ile aydınlanan metin, çizilen zaman çizelgesi ve erişilebilir hareket tercihleri (`prefers-reduced-motion`).
- **GitHub Profil Kartı:** Sayfa sonunda canlı avatar, biyografi, istatistikler ve katkı grafiğiyle GitHub profilim.

## Teknolojiler
- HTML5 (Semantik yapı, SEO & Open Graph etiketleri)
- CSS3 (Özel değişkenler, Grid/Bento, Glassmorphism, SVG doku katmanı)
- Vanilla JavaScript (ES6+, Canvas API, IntersectionObserver, Fetch API)
- Google Fonts (`Space Grotesk`, `Inter`, `JetBrains Mono`)

## Yerelde Çalıştırma
Herhangi bir kurulum gerekmez. Proje klasöründe yerleşik Python sunucusu ile hemen açabilirsin:

```bash
python3 -m http.server 8000
```

Ardından tarayıcıda `http://localhost:8000` adresine git.

## İçeriği Düzenleme
- Metinler, projeler ve yolculuk adımları: `index.html`
- Renk paleti, tipografi ve düzen: `css/style.css`
- Terminal komutları, GitHub kullanıcı adı ve animasyonlar: `js/main.js`
