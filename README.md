# Softmax Load Balancer Simulation

Bu proje, dağıtık sistemlerde değişken ve gürültülü sunucu performanslarını optimize etmek amacıyla tasarlanmış, Softmax tabanlı akıllı bir yük dengeleyici (load balancer) simülasyonudur.

## Proje Hakkında

Geleneksel yük dengeleme algoritmaları (Round-Robin, Random vb.), sunucuların performanslarının zamanla değiştiği (non-stationary) durumlarda genellikle verimsiz kalmaktadır. Bu projede, geçmiş performans verilerinden öğrenen ve olasılıksal seçim yapan **Softmax Action Selection** algoritması kullanılmıştır.

### Temel Özellikler

- **Dinamik Ortam:** Sunucuların gerçek gecikme süreleri "random walk" prensibiyle zamanla değişir.
- **Gürültülü Ölçüm:** Her istekte ölçülen gecikme sürelerine rastgele gürültü (noise) eklenerek gerçekçi bir ağ ortamı simüle edilir.
- **Softmax Algoritması:** Keşif (exploration) ve sömürü (exploitation) dengesini sağlayarak toplam gecikmeyi minimize eder.
- **Karşılaştırmalı Analiz:** Geliştirilen algoritma Round Robin ve Random seçim yöntemleriyle kıyaslanır.

## Kurulum ve Çalıştırma

Proje TypeScript ile geliştirilmiştir. İhtiyaç duyulan bağımlılıkları yüklemek ve simülasyonu başlatmak için aşağıdaki komutlar kullanılabilir:

```bash
# Bağımlılıkları kontrol etmek/indirmek ve simülasyonu çalıştırmak için:
npx tsx softmax.ts
```

## Analiz Parametreleri

Algoritmanın başarısını etkileyen temel parametreler:

- **Tau (Temperature):** Seçimlerin ne kadar "rastgele" veya "tahmine odaklı" olacağını belirler.
- **Alpha (Learning Rate):** Sistemin yeni performans verilerine ne kadar hızlı adapte olacağını kontrol eder.

## Sonuçlar

Yapılan testler sonucunda, Softmax algoritmasının değişen sunucu koşullarına hızla uyum sağladığı ve sabit algoritmalara kıyasla ortalama %60'ye varan gecikme iyileştirmesi sunduğu gözlemlenmiştir.
