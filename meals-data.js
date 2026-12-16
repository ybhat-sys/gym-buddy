/* Gym Buddy — Meals data: Whole40-style recipes (no dairy, no added sugar, nothing processed; a little grain is fine).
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
  const GM = n => [n, 'tsp', 'Garam masala', 'sp'];
  const CHI = n => [n, 'tsp', 'Chili powder', 'sp'];
  const PEP = [1, 'tsp', 'Black pepper', 'sp'];

  /* kind: in (Indian-inspired) | gl (global) | bf (breakfast). heat: pot | oven | stove | none. */
  const R = (id, name, icon, tint, kind, time, box, tags, heat, ing, steps, batch, extra) =>
    Object.assign({ id, name, icon, tint, kind, time, box, p: tags[0], v: tags[1], g: tags[2], f: tags[3], heat, ing, steps, cook: batch }, extra || {});

  const RECIPES = [
    R('tandoori', 'Tandoori chicken thighs', '🍗', 'peach', 'in', 45, true, [1, 1, 0, 1], 'oven',
      [[2, 'lb', 'Boneless chicken thighs', 'mf'], [0.5, 'cup', 'Unsweetened coconut yogurt (or 2 tbsp extra oil)', 'fr'], LEM(1), GAR(4), GIN(1), [3, '', 'Bell peppers', 'pr'], ON(1), OIL(2), CHI(2), COR(2), CUM(1), GM(1), TUR(0.5), SALT],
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
      [[1.5, 'lb', 'White fish fillets (cod or tilapia)', 'mf'], [1, 'can', 'Coconut milk (plain)', 'pa'], [1, 'lb', 'Green beans', 'pr'], ON(1), TOM(2), GAR(3), GIN(1), OIL(1), TUR(0.5), COR(2), CHI(1), [1, 'tsp', 'Mustard seeds', 'sp'], SALT, LEM(1), CIL],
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
      'Bake turkey meatballs while the tomato sauce simmers.', { freeze: true }),
    R('shrimp', 'Shrimp & vegetable stir-fry', '🍤', 'lav', 'gl', 20, true, [1, 2, 0, 0.5], 'stove',
      [[1.5, 'lb', 'Shrimp, peeled', 'fz'], [2, '', 'Broccoli crowns', 'pr'], [2, '', 'Bell peppers', 'pr'], [8, 'oz', 'Mushrooms', 'pr'], [1, 'bunch', 'Scallions', 'pr'], GAR(4), GIN(1), LEM(1), OIL(2), CHI(0.5), SALT, PEP],
      ['Thaw and pat the shrimp dry.', 'Sear in 1 tbsp oil, 2 minutes a side; set aside.', 'Stir-fry broccoli, peppers and mushrooms on high with a splash of water.', 'Add garlic, ginger and chili for 1 minute.', 'Return shrimp; finish with lime and scallions.'],
      'Do the quick shrimp stir-fry near the end.', { soon: true }),
    R('beefbroc', 'Beef & broccoli skillet', '🥦', 'mint', 'gl', 25, true, [1, 2, 0, 0.5], 'stove',
      [[1.5, 'lb', 'Flank or sirloin steak', 'mf'], [3, '', 'Broccoli crowns', 'pr'], [2, '', 'Carrots', 'pr'], ON(1), GAR(5), GIN(1), OIL(2), [1, 'tbsp', 'Toasted sesame oil', 'sp'], [1, 'tbsp', 'Rice vinegar (unseasoned)', 'pa'], SALT, PEP],
      ['Slice beef thinly against the grain; salt and pepper it.', 'Sear in batches in hot oil; set aside.', 'Cook onion, carrot and broccoli with a splash of water until crisp-tender.', 'Add garlic and ginger.', 'Return beef; toss with vinegar and sesame oil.'],
      'Sear the beef and broccoli in a hot skillet.'),
    R('tofubhurji', 'Tofu & veg masala', '🧆', 'butter', 'in', 25, true, [1, 2, 0, 0.5], 'stove',
      [[2, 'block', 'Extra-firm tofu', 'fr'], [2, '', 'Bell peppers', 'pr'], [8, 'oz', 'Mushrooms', 'pr'], ON(1), TOM(2), GAR(3), GIN(1), OIL(2), CUM(1), COR(1), GM(1), TUR(0.5), SALT, CIL],
      ['Press the tofu 10 minutes, then crumble or cube.', 'Sizzle cumin in oil; cook onion, garlic and ginger.', 'Add peppers, mushrooms and tomatoes; cook until soft.', 'Add spices and tofu; cook 6 minutes.', 'Finish with cilantro.'],
      'Cook the tofu & veg masala.'),
    R('eggmuffins', 'Veggie egg muffins', '🧁', 'butter', 'bf', 30, true, [1, 1, 0, 0.5], 'oven',
      [[10, '', 'Eggs', 'fr'], [0.25, 'lb', 'Spinach', 'pr'], [1, '', 'Bell peppers', 'pr'], ON(1), [8, 'oz', 'Mushrooms', 'pr'], OIL(1), PEP, SALT],
      ['Heat oven to 400°F / 200°C and grease a 12-cup muffin tin well.', 'Sauté onion, pepper and mushrooms until dry.', 'Divide veg and spinach among the cups.', 'Pour over beaten, seasoned eggs.', 'Bake 18–20 minutes. 3 muffins a portion; reheats in 30 seconds.'],
      'Bake a tin of veggie egg muffins.', { freeze: true }),
    R('chia', 'Coconut chia pots', '🥥', 'blue', 'bf', 10, true, [0, 0, 0, 1], 'none',
      [[0.5, 'cup', 'Chia seeds', 'pa'], [1, 'can', 'Coconut milk (plain)', 'pa'], [1, 'cup', 'Unsweetened almond milk', 'fr'], [2, 'cup', 'Berries', 'pr'], [0.5, 'cup', 'Almonds or walnuts', 'pa'], [1, 'tsp', 'Cinnamon', 'sp'], [0.5, 'tsp', 'Cardamom', 'sp']],
      ['Whisk chia, coconut milk, almond milk and spices.', 'Wait 5 minutes and whisk again.', 'Divide into 4 jars and chill at least 2 hours.', 'Top with berries and nuts. Pair with eggs for more protein.'],
      'Stir up 4 coconut chia jars.'),
    R('chickpeasalad', 'Chickpea chaat salad', '🥒', 'lav', 'in', 15, true, [1, 2, 0, 1], 'none',
      [[2, 'can', 'Chickpeas (15 oz, plain)', 'pa'], [8, '', 'Eggs', 'fr'], [2, '', 'Cucumbers', 'pr'], TOM(3), ON(1), LEM(2), CIL, [2, 'tbsp', 'Olive oil', 'sp'], CUM(1), CHI(0.5), SALT],
      ['Hard-boil the eggs (10 minutes), cool and peel.', 'Rinse the chickpeas.', 'Dice cucumber, tomato and onion.', 'Toss with lemon, oil, roasted cumin, chili, salt and cilantro.', 'Pack with 2 halved eggs per portion. No reheating needed.'],
      'Boil eggs and toss the chickpea chaat.'),
    R('cabbagekeema', 'Cabbage & chicken stir-fry', '🥙', 'mint', 'in', 25, true, [1, 2, 0, 0.5], 'stove',
      [[1.5, 'lb', 'Ground chicken', 'mf'], [1, '', 'Green cabbage (small head)', 'pr'], [2, '', 'Carrots', 'pr'], ON(1), GAR(3), GIN(1), OIL(2), [1, 'tsp', 'Mustard seeds', 'sp'], TUR(0.5), COR(2), CHI(1), SALT, LEM(1)],
      ['Pop mustard seeds in oil; cook the onion.', 'Add garlic, ginger and chicken; brown well.', 'Add spices.', 'Add shredded cabbage and carrot; cook covered 8 minutes, then uncovered 3.', 'Finish with lemon.'],
      'Stir-fry cabbage & chicken.', { freeze: true })
  ];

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
