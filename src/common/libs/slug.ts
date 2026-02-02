export function generateSlug(text: string): string {
   return (
      text
         .toLowerCase()
         .trim()
         // Türkçe karakterleri İngilizce karşılıklarına çevir
         .replace(/ğ/g, 'g')
         .replace(/ü/g, 'u')
         .replace(/ş/g, 's')
         .replace(/ı/g, 'i')
         .replace(/ö/g, 'o')
         .replace(/ç/g, 'c')
         // Boşlukları ve özel karakterleri tire ile değiştir
         .replace(/[^\w\s-]/g, '')
         .replace(/\s+/g, '-')
         // Birden fazla tireyi tek tireye çevir
         .replace(/-+/g, '-')
         // Başta ve sonda tire varsa kaldır
         .replace(/^-+|-+$/g, '')
   );
}
