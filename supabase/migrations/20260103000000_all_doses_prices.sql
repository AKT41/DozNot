-- Eksik ara dozlarin idempotent olarak eklenmesi / guncellenmesi (8 doz tam liste)
insert into public.reference_prices (id, brand, label, form_type, doses_per_box, price_try, sgk_coverage_try, notes, sort_order)
values
  ('ozempic-pen', 'Ozempic', 'Ozempic 0,25 / 0,5 / 1 mg (1 kalem, 4 doz)', 'pen', 4, 10643.48, 0.00, '1 kullanıma hazır kalem, haftalık 4 doz. SGK kapsamı dışındadır.', 1),
  ('wegovy-low', 'Wegovy', 'Wegovy 0,25 / 0,5 / 1 mg (1 kalem, 4 doz)', 'pen', 4, 10643.48, 0.00, 'Başlangıç ve ara doz kalemi, haftalık 4 doz. SGK kapsamı dışındadır.', 2),
  ('wegovy-1-7', 'Wegovy', 'Wegovy 1,7 mg (1 kalem, 4 doz)', 'pen', 4, 14950.00, 0.00, '1,7 mg ara doz kalemi, haftalık 4 doz. SGK kapsamı dışındadır.', 3),
  ('wegovy-2-4', 'Wegovy', 'Wegovy 2,4 mg idame (1 kalem, 4 doz)', 'pen', 4, 15990.00, 0.00, '2,4 mg idame kalemi, haftalık 4 doz. SGK kapsamı dışındadır.', 4),
  ('mounjaro-2-5', 'Mounjaro', 'Mounjaro 2,5 mg (4 flakon)', 'vial_4pack', 4, 12294.55, 0.00, 'Türkiye kutusu 4 tek kullanımlık flakon içerir; enjektör kutudan çıkmaz.', 5),
  ('mounjaro-5', 'Mounjaro', 'Mounjaro 5 mg (4 flakon)', 'vial_4pack', 4, 16031.91, 0.00, 'Türkiye kutusu 4 tek kullanımlık flakon içerir; enjektör kutudan çıkmaz.', 6),
  ('mounjaro-7-5-10', 'Mounjaro', 'Mounjaro 7,5 / 10 mg (4 flakon)', 'vial_4pack', 4, 21637.94, 0.00, 'Türkiye kutusu 4 tek kullanımlık flakon içerir; enjektör kutudan çıkmaz.', 7),
  ('mounjaro-12-5-15', 'Mounjaro', 'Mounjaro 12,5 / 15 mg (4 flakon)', 'vial_4pack', 4, 27244.00, 0.00, 'Türkiye kutusu 4 tek kullanımlık flakon içerir; enjektör kutudan çıkmaz.', 8)
on conflict (id) do update set
  brand = excluded.brand,
  label = excluded.label,
  form_type = excluded.form_type,
  doses_per_box = excluded.doses_per_box,
  price_try = excluded.price_try,
  sgk_coverage_try = excluded.sgk_coverage_try,
  notes = excluded.notes,
  sort_order = excluded.sort_order,
  updated_at = now();
