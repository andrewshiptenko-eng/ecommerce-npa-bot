import { runParser } from "../lib/parser";

async function main() {
  console.log("🚀 Запуск парсера НПА...");
  console.log(`Время старта: ${new Date().toISOString()}`);
  console.log("");

  const start = Date.now();
  const result = await runParser();
  const duration = ((Date.now() - start) / 1000).toFixed(2);

  console.log(`📊 Результаты (${duration}с):`);
  console.log(`   Проверено документов: ${result.checked}`);
  console.log(`   Найдено новых: ${result.newFound}`);
  console.log(`   Сохранено в БД: ${result.saved}`);
  console.log(`   Отправлено уведомлений: ${result.notified}`);

  if (result.errors.length > 0) {
    console.log("");
    console.log("⚠️  Ошибки:");
    for (const err of result.errors) {
      console.log(`   - ${err}`);
    }
  }

  console.log("");
  console.log("✅ Парсер завершил работу.");

  if (result.errors.length > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("❌ Критическая ошибка:", err);
  process.exit(1);
});
