/* Gym Buddy — Meals data: Whole30-style recipes (no dairy, no added sugar, nothing processed; a little grain is fine).
   Quantities make 4 portions. Ingredient: [amount, unit, name, aisle]. p/v/g/f = servings per portion (g = cups of cooked grain). */
window.GBMealsData = (() => {
  const AISLES = [['pr', '🥬 Produce'], ['mf', '🍗 Meat & fish'], ['fr', '🥚 Eggs & fridge'], ['fz', '🧊 Frozen'], ['pa', '🥫 Pantry'], ['sp', '🫙 Spices & oils']];
  const OIL = n => [n, 'tbsp', 'Ghee or oil', 'sp'];
  const SALT = [1.5, 'tsp', 'Salt', 'sp'];
  const ON = n => [n, '', 'Onions', 'pr'];
  const GAR = n => [n, 'cloves', 'Garlic', 'pr'];
  const GIN = n => [n, 'inch', 'Fresh ginger', 'pr'];
  const TOM = n => [n, '', 'Tomatoes', 'pr'];
  const LEM = n => [n, '', 'Lemons or limes', 'pr'];
  const CIL = [1, 'bunch', 'Cilantro', 'pr'];
  const TUR = n => [n, 'tsp', 'Turmeric', 'sp'];
  const CUM = n => [n, 'tsp', 'Cumin', 'sp'];
  const COR = n => [n, 'tsp', 'Ground coriander', 'sp'];
  const GM = n => [n, 'tsp', 'Garam masala (pure spices)', 'sp'];
  const CHI = n => [n, 'tsp', 'Chili powder (pure chili)', 'sp'];
  const PEP = [1, 'tsp', 'Black pepper', 'sp'];

  /* kind: in (Indian-inspired) | gl (global) | bf (breakfast). heat: slow | pot | oven | stove | none. time = total minutes, act = hands-on. */
  const R = (id, name, icon, tint, kind, time, box, tags, heat, ing, steps, batch, extra) =>
    Object.assign({ id, name, icon, tint, kind, time, box, p: tags[0], v: tags[1], g: tags[2], f: tags[3], heat, ing, steps, cook: batch }, extra || {});

  const RECIPES = [
    R('tandoori', 'Tandoori chicken thighs', '🍗', 'peach', 'in', 45, true, [1, 1, 0, 1], 'oven',
      [[2, 'lb', 'Boneless chicken thighs', 'mf'], [0.5, 'cup', 'Unsweetened coconut yogurt, no carrageenan (or 2 tbsp extra oil)', 'fr'], LEM(1), GAR(4), GIN(1), [3, '', 'Bell peppers', 'pr'], ON(1), OIL(2), CHI(2), COR(2), CUM(1), GM(1), TUR(0.5), SALT],
      ['Mix yogurt, lemon juice, grated garlic and ginger, spices, salt and 1 tbsp oil. Coat the chicken; rest 20 minutes (or overnight).', 'Heat oven to 400°F / 200°C.', 'Toss sliced peppers and onion with the rest of the oil on a sheet pan. Nestle the chicken on top.', 'Roast 30–35 minutes until the chicken reaches 165°F / 74°C. Broil 2 minutes for char.', 'Squeeze over more lemon and pack with the peppers.'],
      'Roast the tandoori chicken with peppers and onion (30–35 min, to 165°F).', { marinate: 'Marinate the chicken thighs for tandoori.' }),
    R('bhurji', 'Egg bhurji', '🍳', 'butter', 'in', 20, true, [1, 1.5, 0, 1], 'stove',
      [[8, '', 'Eggs', 'fr'], ON(1), TOM(2), [2, '', 'Bell peppers', 'pr'], [0.25, 'lb', 'Spinach', 'pr'], [1, '', 'Green chilies', 'pr'], CIL, OIL(2), CUM(1), TUR(0.5), CHI(0.5), SALT],
      ['Heat ghee or oil; sizzle the cumin.', 'Cook onion and chili 4 minutes, then peppers and tomatoes until soft.', 'Add turmeric, chili powder, salt and spinach.', 'Pour in beaten eggs and stir gently on medium-low until just set.', 'Finish with cilantro. Take it off a little soft so it reheats well.'],
      'Make the egg bhurji; stop while the eggs are still a little soft.'),
    R('chana', 'Chana masala with spinach', '🫘', 'mint', 'in', 35, true, [1, 1.5, 0, 0.5], 'pot',
      [[3, 'can', 'Chickpeas (15 oz, plain)', 'pa'], [1, 'can', 'Crushed tomatoes (no added sugar)', 'pa'], [0.5, 'lb', 'Spinach', 'pr'], ON(2), GAR(4), GIN(1), OIL(2), CUM(1), COR(2), GM(1), TUR(0.5), CHI(1), SALT, LEM(1)],
      ['Cook cumin then onions in ghee or oil until golden.', 'Add garlic, ginger and the dry spices for 1 minute.', 'Add tomatoes and cook down 6 minutes.', 'Add rinsed chickpeas and 1 cup water; simmer 15 minutes, mashing a few.', 'Stir in spinach until wilted; finish with lemon.'],
      'Simmer the chana masala; stir in spinach at the end.', { freeze: true }),
    R('masoor', 'Masoor dal with vegetables', '🍲', 'peach', 'in', 35, true, [1, 2, 0, 0.5], 'pot',
      [[1.5, 'cup', 'Red lentils (masoor dal)', 'pa'], [3, '', 'Carrots', 'pr'], [2, '', 'Zucchini', 'pr'], ON(1), TOM(2), GAR(4), GIN(1), OIL(2), CUM(1), TUR(1), CHI(0.5), SALT, LEM(1), CIL],
      ['Rinse dal; simmer with 5 cups water, turmeric, salt and diced carrot for 15 minutes.', 'Add zucchini and cook 8 minutes more.', 'In a small pan, heat ghee or oil with cumin, then onion, garlic, ginger, tomato and chili.', 'Pour the tadka into the dal and simmer 3 minutes.', 'Finish with lemon and cilantro. Add ½ cup rice on the side if you like (counts as grain).'],
      'Simmer the masoor dal with veg, then pour over the tadka.', { freeze: true }),
    R('moong', 'Moong dal palak', '🥣', 'mint', 'in', 40, true, [1, 1.5, 0, 0.5], 'pot',
      [[1.5, 'cup', 'Split yellow moong dal', 'pa'], [0.5, 'lb', 'Spinach', 'pr'], ON(1), TOM(1), GAR(5), [1, '', 'Green chilies', 'pr'], OIL(2), CUM(1), TUR(1), SALT, LEM(1)],
      ['Rinse dal; simmer with 5 cups water and turmeric until very soft (25–30 minutes).', 'Heat ghee or oil; sizzle cumin, then garlic until golden.', 'Add onion, chili and tomato and cook until soft.', 'Stir in spinach until wilted.', 'Combine with the dal, salt, simmer 3 minutes and add lemon.'],
      'Simmer the moong dal, then fold in the garlic-spinach tadka.', { freeze: true }),
    R('fishcurry', 'Coconut fish curry', '🐟', 'blue', 'in', 30, true, [1, 1.5, 0, 1], 'stove',
      [[1.5, 'lb', 'White fish fillets (cod or tilapia)', 'mf'], [1, 'can', 'Coconut milk (no sulfites or carrageenan)', 'pa'], [1, 'lb', 'Green beans', 'pr'], ON(1), TOM(2), GAR(3), GIN(1), OIL(1), TUR(0.5), COR(2), CHI(1), [1, 'tsp', 'Mustard seeds', 'sp'], SALT, LEM(1), CIL],
      ['Rub fish pieces with turmeric and salt.', 'Heat oil; pop mustard seeds, then soften onion, garlic and ginger.', 'Add tomatoes, coriander and chili; cook 4 minutes.', 'Add coconut milk, ½ cup water and green beans; simmer 8 minutes.', 'Slide in the fish and simmer gently 6 minutes. Add lemon and cilantro.'],
      'Make the coconut fish curry last-ish; add fish for only the final 6 min.', { soon: true }),
    R('palakchicken', 'Palak chicken', '🥘', 'mint', 'in', 45, true, [1, 2, 0, 0.5], 'stove',
      [[2, 'lb', 'Boneless chicken thighs', 'mf'], [1, 'lb', 'Spinach', 'pr'], ON(2), TOM(2), GAR(5), GIN(1), [2, '', 'Green chilies', 'pr'], OIL(2), CUM(1), COR(2), GM(1), TUR(0.5), SALT, LEM(1)],
      ['Wilt the spinach with the chilies, then blend to a purée.', 'Brown the onions with cumin in ghee or oil.', 'Add garlic, ginger, tomatoes and spices; cook until jammy.', 'Add chicken pieces and cook covered 18 minutes, to 165°F / 74°C.', 'Stir in the spinach purée, simmer 5 minutes, add lemon.'],
      'Cook the palak chicken: masala, chicken, then spinach purée.', { freeze: true }),
    R('keema', 'Keema matar', '🫛', 'lav', 'in', 35, true, [1, 1, 0, 0.5], 'stove',
      [[1.5, 'lb', 'Ground chicken, turkey or lamb', 'mf'], [2, 'cup', 'Peas', 'fz'], ON(2), TOM(2), GAR(4), GIN(1), OIL(2), CUM(1), COR(2), GM(1.5), CHI(1), TUR(0.5), SALT, CIL],
      ['Brown onions with cumin in ghee or oil.', 'Add garlic, ginger, then tomatoes and spices.', 'Add the meat; break it up and cook until no pink remains.', 'Add peas and a splash of water; cover 10 minutes.', 'Finish with cilantro. Great in lettuce cups or over cauliflower rice.'],
      'Cook the keema matar; add peas for the last 10 min.', { freeze: true }),
    R('pulao', 'Cauliflower pulao with eggs', '🍛', 'butter', 'in', 30, true, [1, 2, 0, 1], 'stove',
      [[8, '', 'Eggs', 'fr'], [2, 'lb', 'Cauliflower rice', 'fz'], [1, 'cup', 'Peas', 'fz'], [2, '', 'Carrots', 'pr'], ON(1), GIN(1), OIL(2), CUM(1.5), GM(1), TUR(0.5), [0.25, 'cup', 'Cashews', 'pa'], SALT, CIL],
      ['Hard-boil the eggs (10 minutes), cool and peel.', 'Toast cumin and cashews in ghee or oil.', 'Soften onion, ginger and carrot.', 'Add cauliflower rice, peas and spices; cook on high, uncovered, until dry and fluffy.', 'Top each portion with 2 eggs and cilantro.'],
      'Boil eggs and stir-fry the cauliflower pulao.'),
    R('tikkasalad', 'Chicken tikka kachumber bowl', '🥗', 'mint', 'in', 30, true, [1, 2, 0, 1], 'oven',
      [[1.5, 'lb', 'Chicken breast', 'mf'], [2, '', 'Cucumbers', 'pr'], TOM(3), ON(1), LEM(2), CIL, [2, '', 'Avocados', 'pr'], OIL(2), CUM(1), COR(1), GM(1), CHI(1), SALT],
      ['Toss chicken cubes with oil, spices, salt and half the lemon.', 'Roast at 400°F / 200°C for 18–20 minutes, to 165°F / 74°C.', 'Dice cucumber, tomato and onion with cilantro and lemon.', 'Pack salad and chicken in separate sides so it stays crisp.', 'Add avocado the day you eat it. Lovely cold.'],
      'Roast the tikka chicken and chop the kachumber.'),
    R('sheetpan', 'Sheet-pan chicken & veg', '🍠', 'peach', 'gl', 40, true, [1, 2, 0, 1], 'oven',
      [[2, 'lb', 'Boneless chicken thighs', 'mf'], [2, '', 'Broccoli crowns', 'pr'], [2, '', 'Sweet potatoes', 'pr'], [2, '', 'Bell peppers', 'pr'], ON(1), OIL(3), GAR(4), [2, 'tsp', 'Smoked paprika', 'sp'], [1, 'tsp', 'Dried oregano', 'sp'], SALT, PEP, LEM(1)],
      ['Heat oven to 400°F / 200°C.', 'Toss sweet potato cubes with 1 tbsp oil and roast 10 minutes.', 'Add chicken, broccoli, peppers and onion with the rest of the oil and seasonings (use two pans).', 'Roast 25 minutes, to 165°F / 74°C.', 'Squeeze lemon over and portion.'],
      'Roast sheet-pan chicken & veg (sweet potatoes get a 10-min head start).'),
    R('lettucewraps', 'Turkey lettuce wraps', '🥬', 'mint', 'gl', 20, true, [1, 1.5, 0, 0.5], 'stove',
      [[1.5, 'lb', 'Ground turkey', 'mf'], [2, '', 'Lettuce heads (butter or romaine)', 'pr'], [3, '', 'Carrots', 'pr'], [2, '', 'Bell peppers', 'pr'], [1, 'bunch', 'Scallions', 'pr'], GAR(4), GIN(1), LEM(2), OIL(1), [1, 'tbsp', 'Toasted sesame oil', 'sp'], CHI(0.5), SALT, PEP],
      ['Brown the turkey in oil.', 'Add garlic, ginger, diced pepper and grated carrot; cook 5 minutes.', 'Season with lime, sesame oil, chili, salt and pepper.', 'Stir in scallions.', 'Pack filling and lettuce separately; wrap when you eat.'],
      'Cook the turkey wrap filling; wash and dry lettuce leaves.'),
    R('salmon', 'Salmon rice bowls', '🍣', 'blue', 'gl', 30, true, [1, 1.5, 0.5, 1], 'oven',
      [[1.5, 'lb', 'Salmon fillets', 'mf'], [0.75, 'cup', 'Brown or white rice (dry)', 'pa'], [2, '', 'Cucumbers', 'pr'], [1, 'lb', 'Green beans', 'pr'], [2, '', 'Carrots', 'pr'], [2, '', 'Avocados', 'pr'], LEM(1), GIN(1), OIL(2), [1, 'tbsp', 'Toasted sesame oil', 'sp'], SALT, PEP],
      ['Cook the rice.', 'Heat oven to 400°F / 200°C. Toss green beans with oil and salt.', 'Roast beans 8 minutes, add seasoned salmon, roast 12 minutes more.', 'Whisk lime, grated ginger and sesame oil.', 'Build bowls with ½ cup rice each; add cucumber, carrot, avocado and dressing when eating.'],
      'Roast salmon and green beans; portion with ½ cup rice each.', { soon: true, rice: 0.75 }),
    R('soup', 'Chicken vegetable soup', '🍜', 'butter', 'gl', 50, true, [1, 2, 0, 0.5], 'pot',
      [[2, 'lb', 'Bone-in chicken thighs', 'mf'], [4, '', 'Carrots', 'pr'], [4, '', 'Celery stalks', 'pr'], ON(1), [2, '', 'Zucchini', 'pr'], [0.25, 'lb', 'Spinach', 'pr'], GAR(5), GIN(1), OIL(1), TUR(0.5), PEP, SALT, LEM(1)],
      ['Soften onion, carrot and celery in oil.', 'Add garlic, ginger, turmeric, chicken and 8 cups water.', 'Simmer 30 minutes, to 165°F / 74°C.', 'Lift out chicken, shred, and discard skin and bones.', 'Return it with zucchini and spinach; cook 6 minutes. Season with lemon, salt and pepper.'],
      'Get the chicken soup simmering first; shred and finish later.', { freeze: true }),
    R('meatballs', 'Turkey meatballs & zoodles', '🍝', 'peach', 'gl', 35, true, [1, 2, 0, 0.5], 'oven',
      [[1.5, 'lb', 'Ground turkey', 'mf'], [1, '', 'Eggs', 'fr'], [0.5, 'cup', 'Almond flour', 'pa'], [1, 'can', 'Crushed tomatoes (no added sugar)', 'pa'], [4, '', 'Zucchini', 'pr'], ON(1), GAR(5), OIL(2), [2, 'tsp', 'Dried oregano', 'sp'], SALT, PEP],
      ['Mix turkey, egg, almond flour, half the garlic, oregano and salt; roll 20 balls.', 'Bake at 400°F / 200°C for 18 minutes, to 165°F / 74°C.', 'Simmer onion, the rest of the garlic and tomatoes 15 minutes.', 'Turn the meatballs through the sauce.', 'Spiralise or slice zucchini; sauté 2 minutes just before eating.'],
      'Bake turkey meatballs while the tomato sauce simmers.', { act: 25, freeze: true }),
    R('shrimp', 'Shrimp & vegetable stir-fry', '🍤', 'lav', 'gl', 20, true, [1, 2, 0, 0.5], 'stove',
      [[1.5, 'lb', 'Shrimp, peeled (no sulfites)', 'fz'], [2, '', 'Broccoli crowns', 'pr'], [2, '', 'Bell peppers', 'pr'], [8, 'oz', 'Mushrooms', 'pr'], [1, 'bunch', 'Scallions', 'pr'], GAR(4), GIN(1), LEM(1), OIL(2), CHI(0.5), SALT, PEP],
      ['Thaw and pat the shrimp dry.', 'Sear in 1 tbsp oil, 2 minutes a side; set aside.', 'Stir-fry broccoli, peppers and mushrooms on high with a splash of water.', 'Add garlic, ginger and chili for 1 minute.', 'Return shrimp; finish with lime and scallions.'],
      'Do the quick shrimp stir-fry near the end.', { soon: true }),
    R('beefbroc', 'Beef & broccoli skillet', '🥦', 'mint', 'gl', 25, true, [1, 2, 0, 0.5], 'stove',
      [[1.5, 'lb', 'Flank or sirloin steak', 'mf'], [3, '', 'Broccoli crowns', 'pr'], [2, '', 'Carrots', 'pr'], ON(1), GAR(5), GIN(1), OIL(2), [1, 'tbsp', 'Toasted sesame oil', 'sp'], [1, 'tbsp', 'Rice vinegar (unseasoned)', 'pa'], SALT, PEP],
      ['Slice beef thinly against the grain; salt and pepper it.', 'Sear in batches in hot oil; set aside.', 'Cook onion, carrot and broccoli with a splash of water until crisp-tender.', 'Add garlic and ginger.', 'Return beef; toss with vinegar and sesame oil.'],
      'Sear the beef and broccoli in a hot skillet.', { freeze: true }),
    R('tofubhurji', 'Tofu & veg masala', '🧆', 'butter', 'in', 25, true, [1, 2, 0, 0.5], 'stove',
      [[2, 'block', 'Extra-firm tofu', 'fr'], [2, '', 'Bell peppers', 'pr'], [8, 'oz', 'Mushrooms', 'pr'], ON(1), TOM(2), GAR(3), GIN(1), OIL(2), CUM(1), COR(1), GM(1), TUR(0.5), SALT, CIL],
      ['Press the tofu 10 minutes, then crumble or cube.', 'Sizzle cumin in oil; cook onion, garlic and ginger.', 'Add peppers, mushrooms and tomatoes; cook until soft.', 'Add spices and tofu; cook 6 minutes.', 'Finish with cilantro.'],
      'Cook the tofu & veg masala.'),
    R('eggmuffins', 'Veggie egg muffins', '🧁', 'butter', 'bf', 30, true, [1, 1, 0, 0.5], 'oven',
      [[10, '', 'Eggs', 'fr'], [0.25, 'lb', 'Spinach', 'pr'], [1, '', 'Bell peppers', 'pr'], ON(1), [8, 'oz', 'Mushrooms', 'pr'], OIL(1), PEP, SALT],
      ['Heat oven to 400°F / 200°C and grease a 12-cup muffin tin well.', 'Sauté onion, pepper and mushrooms until dry.', 'Divide veg and spinach among the cups.', 'Pour over beaten, seasoned eggs.', 'Bake 18–20 minutes. 3 muffins a portion; reheats in 30 seconds.'],
      'Bake a tin of veggie egg muffins.', { act: 15, freeze: true }),
    R('chia', 'Coconut chia pots', '🥥', 'blue', 'bf', 10, true, [0, 0, 0, 1], 'none',
      [[0.5, 'cup', 'Chia seeds', 'pa'], [1, 'can', 'Coconut milk (no sulfites or carrageenan)', 'pa'], [1, 'cup', 'Unsweetened almond milk (no carrageenan)', 'fr'], [2, 'cup', 'Berries', 'pr'], [0.5, 'cup', 'Almonds or walnuts', 'pa'], [1, 'tsp', 'Cinnamon', 'sp'], [0.5, 'tsp', 'Cardamom', 'sp']],
      ['Whisk chia, coconut milk, almond milk and spices.', 'Wait 5 minutes and whisk again.', 'Divide into 4 jars and chill at least 2 hours.', 'Top with berries and nuts. Pair with eggs for more protein.'],
      'Stir up 4 coconut chia jars.', { act: 10 }),
    R('chickpeasalad', 'Chickpea chaat salad', '🥒', 'lav', 'in', 15, true, [1, 2, 0, 1], 'none',
      [[2, 'can', 'Chickpeas (15 oz, plain)', 'pa'], [8, '', 'Eggs', 'fr'], [2, '', 'Cucumbers', 'pr'], TOM(3), ON(1), LEM(2), CIL, [2, 'tbsp', 'Olive oil', 'sp'], CUM(1), CHI(0.5), SALT],
      ['Hard-boil the eggs (10 minutes), cool and peel.', 'Rinse the chickpeas.', 'Dice cucumber, tomato and onion.', 'Toss with lemon, oil, roasted cumin, chili, salt and cilantro.', 'Pack with 2 halved eggs per portion. No reheating needed.'],
      'Boil eggs and toss the chickpea chaat.'),
    R('cabbagekeema', 'Cabbage & chicken stir-fry', '🥙', 'mint', 'in', 25, true, [1, 2, 0, 0.5], 'stove',
      [[1.5, 'lb', 'Ground chicken', 'mf'], [1, '', 'Green cabbage (small head)', 'pr'], [2, '', 'Carrots', 'pr'], ON(1), GAR(3), GIN(1), OIL(2), [1, 'tsp', 'Mustard seeds', 'sp'], TUR(0.5), COR(2), CHI(1), SALT, LEM(1)],
      ['Pop mustard seeds in oil; cook the onion.', 'Add garlic, ginger and chicken; brown well.', 'Add spices.', 'Add shredded cabbage and carrot; cook covered 8 minutes, then uncovered 3.', 'Finish with lemon.'],
      'Stir-fry cabbage & chicken.', { freeze: true }),

    /* ---- simple ones */
    R('salmonbroc', 'Sheet-pan salmon & broccoli', '🐟', 'blue', 'gl', 25, true, [1, 2, 0, 1], 'oven',
      [[1.5, 'lb', 'Salmon fillets', 'mf'], [3, '', 'Broccoli crowns', 'pr'], GAR(3), LEM(1), OIL(2), SALT, PEP],
      ['Heat oven to 400°F / 200°C.', 'Toss broccoli florets and chopped garlic with oil, salt and pepper on a sheet pan; roast 10 minutes.', 'Nestle in the salmon, season it, and roast 12 minutes until it flakes.', 'Squeeze lemon over everything.'],
      'Roast the salmon and broccoli on one pan.', { act: 10, soon: true }),
    R('tacobowl', 'Turkey taco lettuce bowls', '🌮', 'peach', 'gl', 20, true, [1, 2, 0, 1], 'stove',
      [[1.5, 'lb', 'Ground turkey', 'mf'], [2, '', 'Lettuce heads (butter or romaine)', 'pr'], TOM(3), ON(1), [2, '', 'Avocados', 'pr'], [2, 'tsp', 'Smoked paprika', 'sp'], CUM(2), LEM(2), OIL(1), SALT],
      ['Cook chopped onion in oil for 3 minutes.', 'Add turkey (or ground chicken) and cook until no pink remains.', 'Stir in paprika, cumin, salt and a splash of water.', 'Chop lettuce and tomatoes; keep them separate from the meat.', 'Build bowls with avocado and lime when you eat.'],
      'Brown the taco turkey; chop lettuce and tomatoes (cut more fresh midweek).', { freeze: true }),
    R('shrimpcauli', 'Garlic shrimp & cauliflower rice', '🍤', 'butter', 'gl', 20, true, [1, 2, 0, 0.5], 'stove',
      [[1.5, 'lb', 'Shrimp, peeled (no sulfites)', 'fz'], [2, 'lb', 'Cauliflower rice', 'fz'], [3, '', 'Bell peppers', 'pr'], GAR(4), LEM(1), OIL(2), SALT, PEP],
      ['Thaw the shrimp and pat dry.', 'Cook sliced peppers in 1 tbsp oil for 5 minutes, add cauliflower rice and cook until dry; set aside.', 'In the same pan, heat the rest of the oil and cook shrimp and garlic about 2 minutes a side, until pink.', 'Season, squeeze lemon and serve over the rice. Regular rice works too (not Whole30): ½ cup cooked each, counted as grain.'],
      'Cook the garlic shrimp and cauliflower rice.', { soon: true }),
    R('traybake', 'Chicken & sweet potato tray bake', '🍠', 'peach', 'gl', 40, true, [1, 1.5, 0, 1], 'oven',
      [[2, 'lb', 'Boneless chicken thighs', 'mf'], [3, '', 'Sweet potatoes', 'pr'], [1, 'lb', 'Green beans', 'pr'], GAR(4), [2, 'tsp', 'Smoked paprika', 'sp'], OIL(3), SALT, PEP],
      ['Heat oven to 400°F / 200°C.', 'Toss sweet potato chunks with 1 tbsp oil and roast 10 minutes.', 'Toss chicken and green beans with garlic, paprika, salt, pepper and the rest of the oil.', 'Add to the pan and roast 25 minutes, to 165°F / 74°C.'],
      'Roast the chicken and sweet potato tray (10-min head start for potatoes).', { act: 10, freeze: true }),
    R('tuna', 'Tuna avocado bowls', '🥑', 'mint', 'gl', 15, true, [1, 1.5, 0, 1], 'none',
      [[4, 'can', 'Tuna (5 oz, just tuna in water or olive oil)', 'pa'], [2, '', 'Avocados', 'pr'], [2, '', 'Cucumbers', 'pr'], TOM(2), [3, '', 'Celery stalks', 'pr'], [1, '', 'Lettuce heads (butter or romaine)', 'pr'], LEM(2), [2, 'tbsp', 'Olive oil', 'sp'], SALT, PEP],
      ['Drain the tuna.', 'Mix with chopped celery, lemon, olive oil, salt and pepper.', 'Chop cucumber, tomatoes and lettuce.', 'Halve an avocado on the day and pile the tuna in.'],
      'Mix the tuna salad and chop the veg; cut avocado on the day.', { soon: true }),
    R('beefskillet', 'Beef & veg skillet', '🥘', 'lav', 'gl', 25, true, [1, 2, 0, 0.5], 'stove',
      [[1.5, 'lb', 'Ground beef', 'mf'], [3, '', 'Zucchini', 'pr'], [2, '', 'Bell peppers', 'pr'], ON(1), GAR(3), [1, 'can', 'Diced tomatoes (no added sugar)', 'pa'], [2, 'tsp', 'Smoked paprika', 'sp'], OIL(1), SALT, PEP],
      ['Cook chopped onion in oil for 3 minutes.', 'Add beef and brown it; spoon off extra fat.', 'Add garlic, paprika, salt and pepper.', 'Add zucchini, peppers and tomatoes.', 'Simmer 10 minutes.'],
      'Make the beef & veg skillet.', { freeze: true }),
    R('chili', 'Slow-cooker chicken chili', '🌶️', 'peach', 'gl', 250, true, [1, 1.5, 0, 0], 'slow',
      [[1.5, 'lb', 'Boneless chicken thighs', 'mf'], [2, 'can', 'White beans (15 oz, plain)', 'pa'], [1, 'can', 'Crushed tomatoes (no added sugar)', 'pa'], ON(1), [2, '', 'Bell peppers', 'pr'], GAR(4), CUM(2), [2, 'tsp', 'Smoked paprika', 'sp'], SALT],
      ['Chop the onion, peppers and garlic.', 'Put everything in the slow cooker with 1 cup water, chicken at the bottom.', 'Cook on LOW 6–7 hours or HIGH 3–4 hours, until the chicken reaches 165°F / 74°C.', 'Shred the chicken with two forks and stir it back in.'],
      'Load the slow cooker with the chili first; it cooks by itself.', { act: 10, freeze: true, tlabel: '10 min + 4 hrs slow cooker' }),
    R('jars', 'Chickpea & veg salad jars', '🫙', 'mint', 'gl', 20, true, [1, 2, 0, 1], 'none',
      [[2, 'can', 'Chickpeas (15 oz, plain)', 'pa'], [8, '', 'Eggs', 'fr'], [2, '', 'Cucumbers', 'pr'], TOM(2), [2, '', 'Bell peppers', 'pr'], [0.5, 'lb', 'Spinach', 'pr'], LEM(2), [3, 'tbsp', 'Olive oil', 'sp'], SALT],
      ['Hard-boil the eggs (10 minutes), cool and peel.', 'Shake lemon, olive oil and salt; spoon into 4 jars.', 'Layer chickpeas, peppers, cucumber, tomatoes, then spinach on top.', 'Keep the eggs alongside. Shake when you eat.'],
      'Boil eggs and layer the salad jars (eat within 4 days).'),
    R('rotisserie', 'Rotisserie chicken bowls', '🍗', 'butter', 'gl', 15, true, [1, 2, 0, 1], 'none',
      [[1, '', 'Rotisserie chicken (no sugar, dairy, gluten or MSG)', 'mf'], [0.5, 'lb', 'Salad greens', 'pr'], [3, '', 'Carrots', 'pr'], [2, '', 'Cucumbers', 'pr'], TOM(2), [2, '', 'Avocados', 'pr'], LEM(2), [2, 'tbsp', 'Olive oil', 'sp'], SALT],
      ['Pull the meat off the chicken.', 'Grate the carrots; chop cucumber and tomatoes.', 'Divide greens, veg and chicken into 4 boxes.', 'Add avocado, lemon, oil and salt when you eat.'],
      'Shred the rotisserie chicken and box up the bowls.', { soon: true, tip: 'Check the chicken’s label: many are seasoned with sugar, some with dairy or wheat.' }),
    R('sweethash', 'Sweet potato & egg skillet', '🍳', 'butter', 'bf', 25, true, [1, 1, 0, 1], 'stove',
      [[8, '', 'Eggs', 'fr'], [2, '', 'Sweet potatoes', 'pr'], [0.5, 'lb', 'Spinach', 'pr'], ON(1), [1, 'tsp', 'Smoked paprika', 'sp'], OIL(2), SALT, PEP],
      ['Dice sweet potatoes small; chop the onion.', 'Cook both in oil, covered, 10 minutes, stirring now and then.', 'Add paprika, salt, pepper and spinach until wilted.', 'Make 8 hollows and crack in the eggs.', 'Cover and cook 5 minutes, until set.'],
      'Make the sweet potato & egg skillet.'),
    R('easydal', 'One-pot tomato red lentil dal', '🍅', 'peach', 'in', 30, true, [1, 1, 0, 0.5], 'pot',
      [[1.5, 'cup', 'Red lentils (masoor dal)', 'pa'], [1, 'can', 'Diced tomatoes (no added sugar)', 'pa'], [0.5, 'lb', 'Spinach', 'pr'], GAR(3), TUR(1), CUM(1.5), LEM(1), OIL(2), SALT],
      ['Rinse the lentils.', 'Put lentils, tomatoes, chopped garlic, turmeric, cumin, oil, salt and 4 cups water in a pot.', 'Simmer 20 minutes, stirring now and then, until soft.', 'Stir in spinach until wilted and finish with lemon.'],
      'Put the one-pot dal on to simmer.', { act: 10, freeze: true }),

    /* ---- Whole30-friendly, non-Indian: no grains, legumes, dairy, added sugar or alcohol */
    R('peppersoup', 'Stuffed pepper soup', '🫑', 'peach', 'gl', 40, true, [1, 2, 0, 0.5], 'pot',
      [[1.5, 'lb', 'Ground beef', 'mf'], [3, '', 'Bell peppers', 'pr'], ON(1), GAR(3), [1, 'can', 'Diced tomatoes (no added sugar)', 'pa'], [4, 'cup', 'Chicken broth (gluten-free, no added sugar or MSG)', 'pa'], [1, 'lb', 'Cauliflower rice', 'fz'], [2, 'tsp', 'Smoked paprika', 'sp'], OIL(1), SALT, PEP],
      ['Chop the peppers, onion and garlic.', 'Brown the beef with the onion in oil; spoon off extra fat.', 'Add peppers, garlic, paprika, salt and pepper for 3 minutes.', 'Add tomatoes and broth; simmer 20 minutes.', 'Stir in cauliflower rice and cook 5 minutes.'],
      'Put the stuffed pepper soup on to simmer.', { act: 15, freeze: true, tip: 'Check the broth label for added sugar or wheat.' }),
    R('tomatochicken', 'Creamy sun-dried tomato chicken', '🍅', 'butter', 'gl', 30, true, [1, 1, 0, 1], 'stove',
      [[2, 'lb', 'Boneless chicken thighs', 'mf'], [0.5, 'cup', 'Sun-dried tomatoes (no added sugar or sulfites)', 'pa'], GAR(4), [1, 'can', 'Coconut milk (no sulfites or carrageenan)', 'pa'], [0.5, 'lb', 'Spinach', 'pr'], [2, 'tsp', 'Italian seasoning (herbs only)', 'sp'], OIL(1), SALT, PEP],
      ['Season the chicken with salt, pepper and Italian seasoning.', 'Brown it in oil, 5 minutes a side; set aside.', 'Cook chopped garlic and sun-dried tomatoes for 1 minute.', 'Stir in coconut milk, return the chicken and simmer 12 minutes, to 165°F / 74°C.', 'Stir in spinach until wilted.'],
      'Make the sun-dried tomato chicken.', { act: 20, freeze: true, tip: 'Check the sun-dried tomatoes for added sugar or sulfites.' }),
    R('squashsauce', 'Spaghetti squash & spicy pork sauce', '🍝', 'lav', 'gl', 50, true, [1, 2, 0, 0.5], 'oven',
      [[2, '', 'Spaghetti squash', 'pr'], [1.5, 'lb', 'Ground pork', 'mf'], ON(1), GAR(4), [1, 'can', 'Crushed tomatoes (no added sugar)', 'pa'], [2, 'tsp', 'Italian seasoning (herbs only)', 'sp'], [0.5, 'tsp', 'Red pepper flakes', 'sp'], OIL(1), SALT, PEP],
      ['Heat oven to 400°F / 200°C.', 'Halve and seed the squash; oil, salt and roast cut side down, 35–40 minutes.', 'Meanwhile brown the pork with chopped onion, to 160°F / 71°C.', 'Add garlic, herbs, pepper flakes and tomatoes; simmer 15 minutes.', 'Scrape the squash into strands with a fork and top with the sauce.'],
      'Roast the spaghetti squash and simmer the pork sauce.', { act: 20, freeze: true }),
    R('buffalo', 'Buffalo chicken tray bake', '🔥', 'peach', 'gl', 40, true, [1, 1.5, 0, 1], 'oven',
      [[2, 'lb', 'Boneless chicken thighs', 'mf'], [1.5, 'lb', 'Baby potatoes', 'pr'], [3, '', 'Broccoli crowns', 'pr'], [0.33, 'cup', 'Hot sauce (gluten-free, no added sugar)', 'pa'], OIL(3), SALT, PEP],
      ['Heat oven to 400°F / 200°C.', 'Toss halved potatoes with 1 tbsp oil and salt; roast 10 minutes.', 'Mix hot sauce with 1 tbsp melted ghee or oil and coat the chicken.', 'Add chicken and oiled broccoli to the tray.', 'Roast 25 minutes, to 165°F / 74°C.'],
      'Roast the buffalo chicken tray.', { act: 10, freeze: true }),
    R('gingerslaw', 'Crunchy ginger chicken salad', '🥗', 'mint', 'gl', 15, true, [1, 2, 0, 1], 'none',
      [[1, '', 'Rotisserie chicken (no sugar, dairy, gluten or MSG)', 'mf'], [1, '', 'Green cabbage (small head)', 'pr'], [3, '', 'Carrots', 'pr'], [1, 'bunch', 'Scallions', 'pr'], GIN(1), LEM(2), [3, 'tbsp', 'Coconut aminos', 'pa'], [0.5, 'cup', 'Almonds or walnuts', 'pa'], [3, 'tbsp', 'Olive oil', 'sp'], SALT],
      ['Pull the chicken into bite-size pieces.', 'Shred the cabbage and carrots; slice the scallions.', 'Shake grated ginger, lime, coconut aminos, oil and salt into a dressing.', 'Box the chicken and veg; keep the dressing and nuts on the side.'],
      'Shred the chicken and slaw; shake the ginger dressing.', { soon: true, tip: 'Check the chicken’s label: many are seasoned with sugar, some with dairy or wheat.' }),
    R('tacosoup', 'Slow-cooker chicken taco soup', '🥣', 'butter', 'gl', 250, true, [1, 1.5, 0, 0.5], 'slow',
      [[1.5, 'lb', 'Boneless chicken thighs', 'mf'], [1, 'can', 'Diced tomatoes (no added sugar)', 'pa'], [4, 'cup', 'Chicken broth (gluten-free, no added sugar or MSG)', 'pa'], ON(1), [3, '', 'Bell peppers', 'pr'], CUM(2), [2, 'tsp', 'Smoked paprika', 'sp'], [2, '', 'Avocados', 'pr'], SALT],
      ['Chop the onion and peppers.', 'Put everything except the avocados in the slow cooker.', 'Cook on LOW 6–7 hours or HIGH 3–4 hours, to 165°F / 74°C.', 'Shred the chicken and stir it back in.', 'Top each bowl with avocado on the day.'],
      'Load the slow cooker with the taco soup first; it cooks by itself.', { act: 10, freeze: true, tlabel: '10 min + 4 hrs slow cooker', tip: 'Check the broth label for added sugar or wheat.' }),
    R('carnitas', 'Slow-cooker pork carnitas bowls', '🥬', 'mint', 'gl', 490, true, [1, 1, 0, 1], 'slow',
      [[2.5, 'lb', 'Boneless pork shoulder', 'mf'], ON(1), GAR(4), CUM(2), [2, 'tsp', 'Smoked paprika', 'sp'], LEM(3), [2, '', 'Lettuce heads (butter or romaine)', 'pr'], [2, '', 'Avocados', 'pr'], SALT, PEP],
      ['Rub the pork with cumin, paprika, salt and pepper.', 'Set it on the sliced onion and garlic in the slow cooker; squeeze in 2 limes.', 'Cook on LOW 8 hours, until it pulls apart easily.', 'Shred and toss with the juices.', 'Serve on lettuce with avocado and the last lime.'],
      'Start the carnitas first; it cooks by itself.', { act: 15, freeze: true, tlabel: '15 min + 8 hrs slow cooker' }),
    R('porkhash', 'Pork & sweet potato breakfast hash', '🥔', 'butter', 'bf', 30, true, [1, 1, 0, 0.5], 'stove',
      [[1.25, 'lb', 'Ground pork', 'mf'], [2, '', 'Sweet potatoes', 'pr'], [2, '', 'Bell peppers', 'pr'], ON(1), [0.5, 'lb', 'Spinach', 'pr'], [2, 'tsp', 'Italian seasoning (herbs only)', 'sp'], OIL(1), SALT, PEP],
      ['Dice the sweet potatoes small; chop the peppers and onion.', 'Cook the potatoes in oil, covered, 10 minutes.', 'Push aside and brown the pork with the herbs, salt and pepper, to 160°F / 71°C.', 'Add peppers and onion for 6 minutes.', 'Stir in spinach until wilted.'],
      'Cook the pork breakfast hash.', { act: 25, freeze: true })
  ];

  /* Shortcuts for the fiddlier Indian-inspired recipes. */
  const TIPS = {
    tandoori: 'Use a store-bought tandoori spice mix instead of the separate spices.',
    bhurji: 'Skip the green chili and use 1–2 tsp curry powder for all the spices.',
    chana: 'A chana masala spice mix can replace the cumin, coriander and garam masala.',
    masoor: 'Use jarred ginger-garlic paste and stir it straight into the pot.',
    moong: 'Frozen chopped spinach and jarred ginger-garlic paste save the chopping.',
    fishcurry: 'A fish curry spice mix can replace the coriander, chili and mustard seeds.',
    palakchicken: 'Use frozen chopped spinach and skip the blending.',
    keema: 'A keema or meat masala mix can replace the separate spices.',
    pulao: 'A frozen peas-and-carrots mix saves all the chopping.',
    tikkasalad: 'A tikka masala spice mix can replace the separate spices.',
    tofubhurji: 'Use 2 tsp curry powder for all the spices.',
    chickpeasalad: 'A chaat masala can replace the cumin and chili.',
    cabbagekeema: 'A bag of coleslaw mix replaces the cabbage and carrots.'
  };
  const LABEL_NOTE = ' Check the label for added sugar, dairy or wheat.';
  const HING_NOTE = ' Hing (asafoetida) in blends is often cut with wheat, so look for gluten-free.';

  /* Easy: 25 min hands-on or less, 8 ingredients or fewer (salt, pepper and oil aside), 6 steps or fewer, no spice blends. */
  const BASICS = ['Salt', 'Black pepper', 'Ghee or oil', 'Olive oil'];
  RECIPES.forEach(r => {
    r.act = r.act || r.time;
    r.easy = r.act <= 25 && r.steps.length <= 6 && r.ing.filter(i => BASICS.indexOf(i[2]) < 0).length <= 8 && !r.ing.some(i => i[2].indexOf('Garam masala') === 0);
    if (TIPS[r.id]) r.tip = TIPS[r.id] + (/mix|paste|powder|masala/.test(TIPS[r.id]) ? LABEL_NOTE : '') + (/masala|spice mix|curry powder/.test(TIPS[r.id]) ? HING_NOTE : '');
  });

  /* Diet labels, judged from each ingredient list. NOT_W30 = has a grain or legume (chickpeas, lentils, dal, beans, green peas,
     tofu/soy, rice). Every recipe is gluten-free and dairy-free as written ("Ghee or oil" counts via the oil), so
     re-check these when adding or editing a recipe. */
  const NOT_W30 = ['chana', 'masoor', 'moong', 'keema', 'pulao', 'salmon', 'tofubhurji', 'chickpeasalad', 'chili', 'jars', 'easydal'];
  const VEGAN = ['chana', 'masoor', 'moong', 'tofubhurji', 'chia', 'easydal'];
  RECIPES.forEach(r => { r.w30 = NOT_W30.indexOf(r.id) < 0; r.vegan = VEGAN.indexOf(r.id) >= 0; r.df = true; r.gf = true; });
  /* A one-line swap shown on the recipe; the label stays Not Whole30 because the listed ingredients still include peas. */
  RECIPES.filter(r => r.id === 'keema' || r.id === 'pulao').forEach(r => { r.w30swap = 'swap the green peas for chopped green beans or diced zucchini.'; });

  const SWAPS = [
    ['🥛', 'Milk', 'Unsweetened almond or coconut milk'],
    ['🧀', 'Paneer', 'Firm tofu or eggs'],
    ['🧈', 'Butter', 'Ghee or oil'],
    ['🍶', 'Dahi / raita', 'Unsweetened coconut yogurt, or lemon + cucumber'],
    ['🍨', 'Cream in curries', 'Coconut milk or blended cashews'],
    ['☕', 'Sugar in chai', 'Cinnamon and cardamom'],
    ['🍪', 'Packaged snacks', 'Nuts, fruit or roasted chickpeas'],
    ['🫓', 'Naan', 'A small portion of rice or millet roti (counts as grain)'],
    ['🥤', 'Soda or juice', 'Nimbu soda with a pinch of salt, no sugar'],
    ['🌯', 'Flour wraps', 'Lettuce or cabbage leaves'],
    ['🍅', 'Ketchup', 'Mint–cilantro chutney without sugar']
  ];

  return { AISLES, RECIPES, SWAPS };
})();
