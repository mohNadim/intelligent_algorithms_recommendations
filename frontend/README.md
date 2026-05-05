# المتجر الذكي - Smart Store Frontend

واجهة أمامية حديثة لمتجر إلكتروني ذكي يستخدم تقنيات الخوارزميات الجينية للتوصيات المخصصة.

## المزايا

✅ واجهة عصرية مستجيبة (React + TypeScript + Tailwind CSS)
✅ دعم كامل للغة العربية مع RTL
✅ إدارة حالة متقدمة (Zustand + localStorage)
✅ اتصال سلس مع APIs الخوارزمية الجينية
✅ تجربة تسوق كاملة (السلة + المفضلة + المقارنة)
✅ لوحة تحكم وإحصائيات نظام

## المتطلبات

- Node.js 16+
- npm أو yarn

## التثبيت

```bash
cd frontend
npm install
```

## الإعدادات

ملف `.env` موجود بالفعل ويشير إلى الخادم الخلفي:

```
VITE_API_BASE_URL=http://localhost:5000/api
```

غيّره إذا كان الخادم على عنوان مختلف.

## التشغيل

### وضع التطوير

```bash
npm run dev
```

ستعمل الواجهة على `http://localhost:5173`

### البناء للإنتاج

```bash
npm run build
```

### معاينة الإنتاج

```bash
npm run preview
```

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
