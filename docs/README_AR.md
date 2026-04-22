# نظام التوصيات باستخدام الخوارزمية الجينية
## GA-Based E-commerce Recommendation System

نظام متطور للتوصيات التجارية يعتمد على خوارزمية جينية يدوية (Manual GA) لإيجاد أفضل مجموعة من المنتجات لكل مستخدم.

---

## 🎯 نظرة عامة

### المكونات الرئيسية:

1. **data_handler.py** - معالج البيانات
   - تحميل ملفات Excel (.xlsx)
   - حساب درجات السلوك (Behavior Scores)
   - توفير واجهة موحدة للوصول للبيانات

2. **ga_engine.py** - محرك الخوارزمية الجينية
   - تطبيق يدوي لكل خطوات GA
   - توليد الكروموسومات (قوائم المنتجات)
   - عمليات Selection, Crossover, Mutation

3. **recommender_service.py** - خدمة التوصيات
   - ربط GA مع البيانات
   - تنسيق النتائج النهائية
   - معالجة حالات خاصة

4. **app.py** - تطبيق Flask
   - APIs RESTful كاملة
   - معالجة الطلبات والاستجابات

---

## 📊 البيانات المستخدمة

### behavior_15500.xlsx
- **Columns**: user_id, product_id, viewed, clicked, purchased
- **Size**: 13,500 سجل
- **Scoring**: 
  - viewed = 1 نقطة
  - clicked = 2 نقطة
  - purchased = 5 نقاط

### users.xlsx
- **Columns**: user_id, age, country
- **Total**: 1,000 مستخدم

### products.xlsx
- **Columns**: product_id, category, price
- **Total**: 500 منتج
- **Categories**: Toys, Electronics, Home Appliances, Clothes, Sports, etc.

### ratings.xlsx
- **Columns**: user_id, product_id, rating
- **Rating Scale**: 1-5 نجوم

---

## 🧬 الخوارزمية الجينية - شرح تفصيلي

### 1. التهيئة (Initialization)
```
توليد عشوائي لـ N كروموسوم
كل كروموسوم = قائمة من 5 منتجات عشوائية
```

### 2. حساب الصلاحية (Fitness Calculation)
```
Fitness(Chromosome) = Σ(behavior_score[product_id])

مثال:
Chromosome: [10, 25, 43, 89, 102]
Fitness = score(10) + score(25) + score(43) + score(89) + score(102)
        = 5 + 3 + 4 + 2 + 1 = 15
```

### 3. الاختيار (Selection)
```
استخدام Tournament Selection:
- اختيار عشوائي لـ 3 كروموسومات
- اختيار الأفضل (الأعلى fitness)
↓
هذا يحسّن سرعة التقارب
```

### 4. التهجين (Crossover)
```
Parent 1: [10, 25, 43 | 89, 102]
Parent 2: [15, 30, 50 | 60, 75]
           ↓ نقطة قطع

Child 1:  [10, 25, 43 | 60, 75]
Child 2:  [15, 30, 50 | 89, 102]
```

### 5. الطفرة (Mutation)
```
احتمالية: 15%

Child:    [10, 25, 43, 60, 75]
↓ تطبيق طفرة عشوائية على موضع واحد
Result:   [10, 25, 192, 60, 75]  ← 43 تم استبدالها بـ 192
```

### 6. الحفاظ على النخبة (Elitism)
```
الأفضل 5 كروموسومات من الجيل الحالي
يتم نقلهم مباشرة للجيل التالي
بدون تغيير
```

---

## 🚀 طريقة الاستخدام

### 1. بدء الخادم

```bash
cd /Users/mhd/svu_projects/bia601_project
source .venv/bin/activate
python app.py
```

سيبدأ الخادم على `http://localhost:5000`

### 2. استدعاء الـ APIs

#### الحصول على توصيات لمستخدم واحد:
```bash
curl "http://localhost:5000/api/recommendations/5?top_k=5"
```

**الاستجابة:**
```json
{
  "success": true,
  "user_id": 5,
  "total_interactions": 11,
  "recommendations": [
    {
      "rank": 1,
      "product_id": 394,
      "category": "Electronics",
      "price": 462,
      "behavior_score": 5,
      "user_rating": 0,
      "recommendation_reason": "frequently purchased"
    },
    ...
  ],
  "evolution_stats": {
    "final_best_fitness": 15.0,
    "generations": 20
  }
}
```

#### الحصول على توصيات لعدة مستخدمين:
```bash
curl -X POST http://localhost:5000/api/recommendations/bulk \
  -H "Content-Type: application/json" \
  -d '{
    "user_ids": [1, 2, 3, 5, 10],
    "top_k": 5
  }'
```

#### معلومات المستخدم:
```bash
curl "http://localhost:5000/api/users/5/behavior"
```

#### معلومات المنتج:
```bash
curl "http://localhost:5000/api/products/394"
```

#### إحصائيات النظام:
```bash
curl "http://localhost:5000/api/system/stats"
```

---

## 📈 مثال عملي: خطوات تنفيذ GA

### For User #5:

**الخطوة 1: حساب درجات السلوك**
```
User 5 Interactions:
Product 10:  viewed=1, clicked=1, purchased=1 → score = 5
Product 25:  viewed=1, clicked=1, purchased=0 → score = 3
Product 43:  viewed=1, clicked=0, purchased=0 → score = 1
...total: 11 interactions
```

**الخطوة 2: الجيل الأول (Generation 1)**
```
Population:
Chromosome-1: [10, 25, 43, 89, 102]  Fitness: 15
Chromosome-2: [15, 30, 50, 60, 75]   Fitness: 8
Chromosome-3: [100, 200, 300, 400, 500] Fitness: 2
...
Best: 15
```

**الخطوة 3-20: التطور**
```
Generation 2:  Best Fitness: 16.5
Generation 3:  Best Fitness: 17.2
Generation 4:  Best Fitness: 17.2 (تقارب)
...
Generation 20: Best Fitness: 18.0
```

**الخطوة 21: النتيجة النهائية**
```
Final Recommendation: [394, 42, 273, 306, 186]
Fitness: 18.0
```

---

## ⚙️ المعاملات القابلة للتخصيص

في `app.py` أو `recommender_service.py`:

```python
service.ga_population_size = 50      # حجم المجموعة
service.ga_generations = 20          # عدد الأجيال
service.recommendation_count = 5     # عدد التوصيات
```

### تأثير هذه المعاملات:

| المعامل | القيمة | التأثير |
|--------|--------|--------|
| population_size | أعلى | تنويع أكبر، وقت أطول |
| generations | أعلى | جودة أفضل، وقت أطول |
| mutation_rate | أعلى | تنويع أكبر، تقارب أبطأ |
| elite_size | أعلى | استقرار أفضل |

---

## 🔍 معالجة الحالات الخاصة

### 1. مستخدم جديد (No History)
```python
→ إرجاع المنتجات الأكثر شهرة عموماً
"recommendation_reason": "Popular product (user has no history)"
```

### 2. مستخدم غير موجود
```json
{
  "success": false,
  "error": "User 999999 not found",
  "recommendations": []
}
```

### 3. عدم وجود منتج في السجلات
```
→ Fitness = 0 (لا يُختار تلقائياً)
```

---

## 📝 أمثلة برمجية

### استخدام في Python مباشرة:

```python
from data_handler import DataHandler
from recommender_service import RecommenderService

# تحميل البيانات
handler = DataHandler('./data')
handler.load_all_data()

# إنشاء خدمة التوصيات
service = RecommenderService(handler)

# الحصول على توصيات
result = service.get_recommendations(user_id=5, top_k=5)

# طباعة النتائج
for rec in result['recommendations']:
    print(f"{rec['rank']}. Product {rec['product_id']}: {rec['recommendation_reason']}")
```

### استخدام البيانات الضخمة:

```python
# توصيات لـ 100 مستخدم
user_ids = list(range(1, 101))
bulk_results = service.bulk_recommendations(user_ids, top_k=5)

print(f"Generated recommendations for {len(bulk_results)} users")
```

---

## 🏆 مميزات النظام

✅ **خوارزمية يدوية 100%** - لا توجد مكتبات AI جاهزة  
✅ **قابل للتخصيص** - جميع المعاملات قابلة للتعديل  
✅ **سريع الاستجابة** - تنفيذ فعال للـ GA  
✅ **موثق بالكامل** - تعليقات وشروحات واضحة  
✅ **معالجة الأخطاء** - جميع الحالات مغطاة  
✅ **قابل للتوسع** - بنية نظيفة وسهلة الصيانة  

---

## 📦 المتطلبات

```
Flask>=2.0.0
pandas>=1.3.0
openpyxl>=3.6.0
numpy>=1.21.0
```

---

## 🔗 الملفات الرئيسية

```
/Users/mhd/svu_projects/bia601_project/
├── app.py                    # Flask application
├── data_handler.py           # Data processing
├── ga_engine.py              # GA implementation
├── recommender_service.py    # Recommendation logic
├── test_system.py            # Test script
├── behavior_15500.xlsx       # Behavior data
├── users.xlsx                # User data
├── products.xlsx             # Product data
└── ratings.xlsx              # Ratings data
```

---

## 🧪 اختبار النظام

```bash
python test_system.py
```

---

**Version**: 1.0  
**Last Updated**: April 2026  
**Author**: AI Assistant  
