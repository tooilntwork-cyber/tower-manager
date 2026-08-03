import {
  useEffect,
  useMemo,
  useState,
} from "react";

function Expenses() {
  const readArray = (key) => {
    try {
      const savedData =
        localStorage.getItem(key);

      return savedData
        ? JSON.parse(savedData)
        : [];
    } catch {
      return [];
    }
  };

  const getToday = () => {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(
      today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      today.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const getCurrentMonth = () => {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(
      today.getMonth() + 1
    ).padStart(2, "0");

    return `${year}-${month}`;
  };

  const formatDate = (dateValue) => {
    if (!dateValue) {
      return "غير محدد";
    }

    try {
      return new Date(
        `${String(dateValue).slice(
          0,
          10
        )}T00:00:00`
      ).toLocaleDateString("ar-SY");
    } catch {
      return dateValue;
    }
  };

  const formatNumber = (
    value,
    digits = 2
  ) => {
    return Number(
      value || 0
    ).toLocaleString(undefined, {
      maximumFractionDigits: digits,
    });
  };

  const towers = readArray("towers");
  const partners = readArray("partners");

  const exchangeRates = readArray(
    "exchangeRates"
  );

  const expenseCategories = {
    "الطاقة والكهرباء": [
      "تركيب منظومة طاقة",
      "تركيب ألواح شمسية",
      "ألواح شمسية",
      "إنفلتر",
      "بطاريات",
      "شاحن بطاريات",
      "قاطع كهربائي",
      "قاطع رئيسي",
      "هاوس كهرباء",
      "لوحة توزيع",
      "كابلات كهرباء",
      "أسلاك كهرباء",
      "قواعد وهياكل",
      "منظم جهد",
      "مولدة كهرباء",
      "وقود مولدة",
      "اشتراك مولدة أمبيرات",
"تسديد اشتراك مولدة",
"أجور أمبيرات المولدة",
"اشتراك خط كهرباء عسكري",
"تسديد اشتراك الخط العسكري",
"فاتورة كهرباء حكومية",
"تسديد فاتورة كهرباء",
"رسوم اشتراك الكهرباء",
"رسوم عداد كهرباء",
"تركيب عداد كهرباء",
"صيانة عداد الكهرباء",
"صيانة خط الكهرباء",
"أجور كهربجي",
"غرامة أو تأخير فاتورة كهرباء",
      "زيت مولدة",
      "صيانة مولدة",
      "مراوح تبريد",
      "لوازم كهرباء",
      "أدوات كهربائية",
      "مقاومات كهربائية",
      "كونتاكتور",
      "فيوزات",
      "مفاتيح كهربائية",
      "مأخذ كهرباء",
      "إنارة الموقع",
    ],

    "الأجور والكوادر": [
      "أجور عمال",
      "أجور تركيب",
      "أجور فك وتركيب",
      "فني كهرباء",
      "فني طاقة",
      "فني اتصالات",
      "فني شبكات",
      "مهندس كهرباء",
      "مهندس موقع",
      "حارس موقع",
      "عامل صيانة",
      "عامل تنظيف",
      "سائق",
      "مراقب موقع",
      "أجور رافعة",
      "أجور ونش",
      "أجور حفريات",
      "أجور لحام",
      "أجور حدادة",
    ],

    "السيارات والنقل": [
      "وقود سيارات",
      "صيانة سيارة",
      "تبديل زيت سيارة",
      "قطع تبديل سيارات",
      "إطارات سيارات",
      "بطارية سيارة",
      "أجور نقل",
      "أجور شحن",
      "أجور تحميل وتنزيل",
      "أجور سيارة خدمة",
      "أجور تكسي",
      "أجور سفر",
      "أجور توصيل مواد",
    ],

    "الصيانة والتشغيل": [
      "صيانة البرج",
      "صيانة دورية",
      "إصلاح عطل",
      "قطع تبديل",
      "أدوات صيانة",
      "مستلزمات تشغيل",
      "مواد تنظيف",
      "تنظيف الموقع",
      "صيانة أبواب وأقفال",
      "صيانة غرف الموقع",
      "دهان الموقع",
      "لحام وحدادة",
      "مواد بناء",
      "إسمنت ورمل",
      "تمديدات مياه",
      "صيانة تكييف",
      "غاز تكييف",
    ],

    "الاتصالات والشبكات": [
      "راوتر",
      "سويتش شبكة",
      "كابلات شبكة",
      "فيش شبكة",
      "أنتينات",
      "أجهزة ربط",
      "كاميرات مراقبة",
      "جهاز تسجيل كاميرات",
      "حساسات إنذار",
      "صفارة إنذار",
      "اشتراك إنترنت",
      "اشتراك اتصالات",
      "جهاز اتصال",
      "برمجة أجهزة",
      "صيانة شبكة",
      "تركيب شبكة",
    ],

    "الأمن والحماية": [
      "حارس موقع",
      "كاميرات مراقبة",
      "جهاز إنذار",
      "صفارة إنذار",
      "حساس حركة",
      "حساس باب",
      "كشافات إنارة",
      "أسلاك شائكة",
      "أقفال",
      "أبواب حماية",
      "سياج حماية",
      "مراقبة الموقع",
    ],

    "الإيجار والرسوم": [
      "إيجار موقع",
      "إيجار مستودع",
      "إيجار مكتب",
      "رسوم حكومية",
      "رسوم بلدية",
      "تراخيص",
      "ضرائب",
      "تأمين",
      "رسوم تحويل",
      "عمولات مصرفية",
    ],

    "المشتريات العامة": [
      "قرطاسية",
      "طباعة أوراق",
      "هاتف",
      "كمبيوتر",
      "طابعة",
      "أثاث مكتب",
      "مستلزمات مكتب",
      "مياه شرب",
      "ضيافة",
      "ملابس عمل",
      "أدوات سلامة",
      "طفاية حريق",
    ],

    أخرى: [
      "مصروف طارئ",
      "تعويض",
      "سلفة عمل",
      "مبلغ متنوع",
      "مصروف غير مصنف",
      "أخرى",
    ],
  };

  const unitOptions = [
    "قطعة",
    "جهاز",
    "لوح",
    "بطارية",
    "قاطع",
    "هاوس",
    "متر",
    "لفة",
    "لتر",
    "كيلوغرام",
    "طن",
    "ساعة",
    "يوم",
    "شهر",
    "عامل",
    "فني",
    "مهندس",
    "رحلة",
    "خدمة",
    "مجموعة",
    "فاتورة",
  ];

  const paymentMethods = [
    "نقدي",
    "تحويل مصرفي",
    "حوالة مالية",
    "بطاقة",
    "دفع إلكتروني",
    "دين أو آجل",
    "خصم من حساب",
    "أخرى",
  ];

  const [
    expenses,
    setExpenses,
  ] = useState(() =>
    readArray("expenses")
  );

  const [
    formOpen,
    setFormOpen,
  ] = useState(false);

  const [
    editingId,
    setEditingId,
  ] = useState(null);

  const [
    towerId,
    setTowerId,
  ] = useState("");

  const [
    mainCategory,
    setMainCategory,
  ] = useState("");

  const [
    itemName,
    setItemName,
  ] = useState("");

  const [
    description,
    setDescription,
  ] = useState("");

  const [
    quantity,
    setQuantity,
  ] = useState("1");

  const [
    unit,
    setUnit,
  ] = useState("قطعة");

  const [
    unitPrice,
    setUnitPrice,
  ] = useState("");

  const [
    amount,
    setAmount,
  ] = useState("");

  const [
    currency,
    setCurrency,
  ] = useState("USD");

  const [
    date,
    setDate,
  ] = useState(getToday());

  const [
    supplierName,
    setSupplierName,
  ] = useState("");

  const [
    invoiceNumber,
    setInvoiceNumber,
  ] = useState("");

  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState("نقدي");

  const [
    payerType,
    setPayerType,
  ] = useState("towerFund");

  const [
    payerPartnerId,
    setPayerPartnerId,
  ] = useState("");

  const [
    paymentTreatment,
    setPaymentTreatment,
  ] = useState("reimbursable");

  const [
    notes,
    setNotes,
  ] = useState("");

  const [
    searchTerm,
    setSearchTerm,
  ] = useState("");

  const [
    towerFilter,
    setTowerFilter,
  ] = useState("all");

  const [
    categoryFilter,
    setCategoryFilter,
  ] = useState("all");

  const [
    payerFilter,
    setPayerFilter,
  ] = useState("all");

  const [
    monthFilter,
    setMonthFilter,
  ] = useState(
    getCurrentMonth()
  );

  const [
    message,
    setMessage,
  ] = useState("");

  useEffect(() => {
    localStorage.setItem(
      "expenses",
      JSON.stringify(expenses)
    );
  }, [expenses]);

  const partnersForSelectedTower =
    useMemo(() => {
      if (!towerId) {
        return [];
      }

      return partners.filter(
        (partner) =>
          String(partner.towerId) ===
          String(towerId)
      );
    }, [partners, towerId]);

  const itemOptions = useMemo(() => {
    if (
      mainCategory &&
      expenseCategories[mainCategory]
    ) {
      return expenseCategories[
        mainCategory
      ];
    }

    return Object.values(
      expenseCategories
    ).flat();
  }, [mainCategory]);

  const calculatedAmount =
    Number(quantity || 0) *
    Number(unitPrice || 0);

  const findExchangeRate = (
    operationDate
  ) => {
    const matchedRate =
      exchangeRates
        .filter((rate) => {
          const value = Number(
            rate.mid ||
              rate.buy ||
              rate.sell ||
              0
          );

          return (
            rate.date &&
            rate.date <= operationDate &&
            value > 0
          );
        })
        .sort((a, b) =>
          String(
            b.date
          ).localeCompare(
            String(a.date)
          )
        )[0];

    if (!matchedRate) {
      return {
        value: 0,
        date: "",
        type: "",
      };
    }

    if (
      Number(
        matchedRate.mid || 0
      ) > 0
    ) {
      return {
        value: Number(
          matchedRate.mid
        ),
        date: matchedRate.date,
        type: "mid",
      };
    }

    if (
      Number(
        matchedRate.buy || 0
      ) > 0
    ) {
      return {
        value: Number(
          matchedRate.buy
        ),
        date: matchedRate.date,
        type: "buy",
      };
    }

    return {
      value: Number(
        matchedRate.sell || 0
      ),
      date: matchedRate.date,
      type: "sell",
    };
  };

  const currentRate = useMemo(() => {
    return findExchangeRate(date);
  }, [date, exchangeRates]);

  const getRateTypeName = (
    rateType
  ) => {
    const names = {
      mid: "السعر الوسطي",
      buy: "سعر الشراء",
      sell: "سعر البيع",
    };

    return (
      names[rateType] ||
      "غير محدد"
    );
  };

  const getPayerName = (
    expense
  ) => {
    if (expense.paidByName) {
      return expense.paidByName;
    }

    if (
      expense.payerType ===
      "towerFund"
    ) {
      return "صندوق البرج";
    }

    if (
      expense.payerType ===
      "partner"
    ) {
      const partner =
        partners.find(
          (savedPartner) =>
            String(
              savedPartner.id
            ) ===
            String(
              expense.payerPartnerId
            )
        );

      return (
        partner?.name ||
        expense.partnerName ||
        "شريك غير محدد"
      );
    }

    return "غير محدد";
  };

  const getSavedCategory = (
    expense
  ) => {
    return (
      expense.mainCategory ||
      "غير مصنف"
    );
  };

  const getSavedItemName = (
    expense
  ) => {
    return (
      expense.itemName ||
      expense.category ||
      expense.expenseType ||
      "مصروف"
    );
  };

  const getSavedTreatment = (
    expense
  ) => {
    if (
      expense.payerType ===
      "towerFund"
    ) {
      return "towerFund";
    }

    return (
      expense.paymentTreatment ||
      "reimbursable"
    );
  };

  const treatmentNames = {
    towerFund:
      "مدفوع من صندوق البرج",

    reimbursable:
      "مستحق للشريك ويجب إرجاعه",

    contribution:
      "مساهمة إضافية غير مستردة",

    deductProfit:
      "يُخصم من أرباح الشريك",
  };

  const treatmentShortNames = {
    towerFund: "صندوق البرج",
    reimbursable: "مستحق للشريك",
    contribution: "مساهمة",
    deductProfit:
      "خصم من الأرباح",
  };

  const treatmentIcons = {
    towerFund: "💼",
    reimbursable: "↩",
    contribution: "🤝",
    deductProfit: "📉",
  };

  const resetForm = () => {
    setTowerId("");
    setMainCategory("");
    setItemName("");
    setDescription("");
    setQuantity("1");
    setUnit("قطعة");
    setUnitPrice("");
    setAmount("");
    setCurrency("USD");
    setDate(getToday());
    setSupplierName("");
    setInvoiceNumber("");
    setPaymentMethod("نقدي");
    setPayerType("towerFund");
    setPayerPartnerId("");
    setPaymentTreatment(
      "reimbursable"
    );
    setNotes("");
    setEditingId(null);
  };

  const openNewForm = () => {
    resetForm();
    setMessage("");
    setFormOpen(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const closeForm = () => {
    resetForm();
    setMessage("");
    setFormOpen(false);
  };

  const handleQuantityChange = (
    newValue
  ) => {
    setQuantity(newValue);

    if (
      Number(newValue) > 0 &&
      Number(unitPrice) > 0
    ) {
      setAmount(
        String(
          Number(newValue) *
            Number(unitPrice)
        )
      );
    }
  };

  const handleUnitPriceChange = (
    newValue
  ) => {
    setUnitPrice(newValue);

    if (
      Number(quantity) > 0 &&
      Number(newValue) > 0
    ) {
      setAmount(
        String(
          Number(quantity) *
            Number(newValue)
        )
      );
    }
  };

  const saveExpense = () => {
    setMessage("");

    if (!towerId) {
      setMessage(
        "⚠️ اختر البرج"
      );

      return;
    }

    if (!mainCategory) {
      setMessage(
        "⚠️ اختر التصنيف الرئيسي للمصروف"
      );

      return;
    }

    if (!itemName.trim()) {
      setMessage(
        "⚠️ اختر أو اكتب بند المصروف"
      );

      return;
    }

    if (
      !amount ||
      Number(amount) <= 0
    ) {
      setMessage(
        "⚠️ اكتب مبلغًا صحيحًا أكبر من صفر"
      );

      return;
    }

    if (!date) {
      setMessage(
        "⚠️ اختر تاريخ المصروف"
      );

      return;
    }

    if (
      payerType === "partner" &&
      !payerPartnerId
    ) {
      setMessage(
        "⚠️ اختر الشريك الذي دفع المصروف"
      );

      return;
    }

    const selectedTower =
      towers.find(
        (tower) =>
          String(tower.id) ===
          String(towerId)
      );

    if (!selectedTower) {
      setMessage(
        "⚠️ البرج المحدد غير موجود"
      );

      return;
    }

    const selectedPartner =
      partners.find(
        (partner) =>
          String(partner.id) ===
          String(payerPartnerId)
      );

    const oldExpense =
      expenses.find(
        (expense) =>
          String(expense.id) ===
          String(editingId)
      );

    let paidByName =
      "صندوق البرج";

    if (
      payerType === "partner"
    ) {
      paidByName =
        selectedPartner?.name ||
        "شريك غير محدد";
    }

    let rateSnapshot =
      currentRate;

    if (
      rateSnapshot.value <= 0 &&
      oldExpense &&
      oldExpense.date === date &&
      Number(
        oldExpense.exchangeRateValue ||
          0
      ) > 0
    ) {
      rateSnapshot = {
        value: Number(
          oldExpense.exchangeRateValue
        ),

        date:
          oldExpense.exchangeRateDate ||
          date,

        type:
          oldExpense.exchangeRateType ||
          "mid",
      };
    }

    const savedExpense = {
      ...(oldExpense || {}),

      id:
        editingId ||
        Date.now(),

      towerId:
        selectedTower.id,

      towerName:
        selectedTower.name,

      mainCategory,

      itemName:
        itemName.trim(),

      category:
        itemName.trim(),

      description:
        description.trim(),

      quantity:
        Number(quantity || 1),

      unit,

      unitPrice:
        Number(unitPrice || 0),

      amount:
        Number(amount),

      currency,

      date,

      supplierName:
        supplierName.trim(),

      invoiceNumber:
        invoiceNumber.trim(),

      paymentMethod,

      payerType,

      payerPartnerId:
        payerType === "partner"
          ? selectedPartner?.id ||
            payerPartnerId
          : "",

      partnerName:
        payerType === "partner"
          ? selectedPartner?.name ||
            ""
          : "",

      paidByName,

      paymentTreatment:
        payerType === "towerFund"
          ? "towerFund"
          : paymentTreatment,

      notes:
        notes.trim(),

      exchangeRateValue:
        rateSnapshot.value,

      exchangeRateDate:
        rateSnapshot.date,

      exchangeRateType:
        rateSnapshot.type,

      createdAt:
        oldExpense?.createdAt ||
        new Date().toISOString(),

      updatedAt:
        new Date().toISOString(),
    };

    if (editingId) {
      setExpenses(
        expenses.map((expense) =>
          String(expense.id) ===
          String(editingId)
            ? savedExpense
            : expense
        )
      );

      setMessage(
        "✅ تم تعديل المصروف بنجاح"
      );
    } else {
      setExpenses([
        savedExpense,
        ...expenses,
      ]);

      setMessage(
        "✅ تم تسجيل المصروف بنجاح"
      );
    }

    resetForm();
    setFormOpen(false);
  };

  const editExpense = (
    expense
  ) => {
    const savedPayerType =
      expense.payerType ||
      (
        expense.payerPartnerId
          ? "partner"
          : "towerFund"
      );

    setTowerId(
      String(
        expense.towerId || ""
      )
    );

    setMainCategory(
      expense.mainCategory ||
        "أخرى"
    );

    setItemName(
      getSavedItemName(expense)
    );

    setDescription(
      expense.description || ""
    );

    setQuantity(
      String(
        expense.quantity || 1
      )
    );

    setUnit(
      expense.unit || "قطعة"
    );

    setUnitPrice(
      expense.unitPrice
        ? String(
            expense.unitPrice
          )
        : ""
    );

    setAmount(
      String(
        expense.amount || ""
      )
    );

    setCurrency(
      expense.currency ||
        "USD"
    );

    setDate(
      expense.date ||
        getToday()
    );

    setSupplierName(
      expense.supplierName ||
        expense.vendorName ||
        expense.workerName ||
        ""
    );

    setInvoiceNumber(
      expense.invoiceNumber ||
        expense.invoice ||
        ""
    );

    setPaymentMethod(
      expense.paymentMethod ||
        "نقدي"
    );

    setPayerType(
      savedPayerType
    );

    setPayerPartnerId(
      String(
        expense.payerPartnerId ||
          ""
      )
    );

    setPaymentTreatment(
      savedPayerType ===
        "towerFund"
        ? "reimbursable"
        : expense.paymentTreatment ||
          "reimbursable"
    );

    setNotes(
      expense.notes || ""
    );

    setEditingId(expense.id);
    setFormOpen(true);

    setMessage(
      "✏️ أنت الآن تعدّل عملية مصروف"
    );

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const deleteExpense = (
    expense
  ) => {
    const confirmed =
      window.confirm(
        `هل أنت متأكد من حذف مصروف ${formatNumber(
          expense.amount
        )} ${
          expense.currency
        } الخاص ببند ${getSavedItemName(
          expense
        )}؟`
      );

    if (!confirmed) {
      return;
    }

    setExpenses(
      expenses.filter(
        (savedExpense) =>
          String(
            savedExpense.id
          ) !==
          String(expense.id)
      )
    );

    if (
      String(editingId) ===
      String(expense.id)
    ) {
      closeForm();
    }

    setMessage(
      "✅ تم حذف عملية المصروف"
    );
  };

  const filteredExpenses =
    useMemo(() => {
      const normalizedSearch =
        searchTerm
          .trim()
          .toLowerCase();

      return expenses
        .filter((expense) => {
          const matchesTower =
            towerFilter === "all" ||
            String(
              expense.towerId
            ) ===
              String(towerFilter);

          const savedPayerType =
            expense.payerType ||
            (
              expense.payerPartnerId
                ? "partner"
                : "towerFund"
            );

          const matchesPayer =
            payerFilter === "all" ||
            savedPayerType ===
              payerFilter;

          const savedCategory =
            getSavedCategory(
              expense
            );

          const matchesCategory =
            categoryFilter ===
              "all" ||
            savedCategory ===
              categoryFilter;

          const matchesMonth =
            !monthFilter ||
            String(
              expense.date || ""
            ).startsWith(
              monthFilter
            );

          const searchableText = [
            expense.towerName,
            savedCategory,
            getSavedItemName(
              expense
            ),
            expense.description,
            expense.supplierName,
            expense.vendorName,
            expense.workerName,
            expense.invoiceNumber,
            expense.paymentMethod,
            getPayerName(expense),
            expense.notes,
            expense.amount,
            expense.currency,
            expense.date,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();

          const matchesSearch =
            !normalizedSearch ||
            searchableText.includes(
              normalizedSearch
            );

          return (
            matchesTower &&
            matchesPayer &&
            matchesCategory &&
            matchesMonth &&
            matchesSearch
          );
        })
        .sort((a, b) => {
          if (a.date === b.date) {
            return (
              Number(b.id) -
              Number(a.id)
            );
          }

          return String(
            b.date || ""
          ).localeCompare(
            String(a.date || "")
          );
        });
    }, [
      expenses,
      towerFilter,
      categoryFilter,
      payerFilter,
      monthFilter,
      searchTerm,
      partners,
    ]);

  const filteredUSD =
    filteredExpenses
      .filter(
        (expense) =>
          expense.currency ===
          "USD"
      )
      .reduce(
        (total, expense) =>
          total +
          Number(
            expense.amount || 0
          ),
        0
      );

  const filteredSYP =
    filteredExpenses
      .filter(
        (expense) =>
          expense.currency ===
          "SYP"
      )
      .reduce(
        (total, expense) =>
          total +
          Number(
            expense.amount || 0
          ),
        0
      );

  const filteredFundCount =
    filteredExpenses.filter(
      (expense) =>
        expense.payerType ===
          "towerFund" ||
        (
          !expense.payerType &&
          !expense.payerPartnerId
        )
    ).length;

  const filteredPartnerCount =
    filteredExpenses.filter(
      (expense) =>
        expense.payerType ===
          "partner" ||
        Boolean(
          expense.payerPartnerId
        )
    ).length;

  const reimbursableCount =
    filteredExpenses.filter(
      (expense) =>
        getSavedTreatment(
          expense
        ) === "reimbursable"
    ).length;

  return (
    <div
      dir="rtl"
      className="expenses-page"
    >
      <style>
        {`
          .expenses-page {
            width: 100%;
            max-width: 1500px;
            margin: 0 auto;
          }

          .expenses-header {
            position: relative;
            overflow: hidden;
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 18px;
            flex-wrap: wrap;
            padding: 24px;
            border: 1px solid rgba(239, 68, 68, 0.2);
            border-radius: var(--radius-large);
            background:
              linear-gradient(
                135deg,
                rgba(72, 29, 42, 0.96),
                rgba(24, 27, 47, 0.98)
              );
            box-shadow: var(--shadow-card);
          }

          .expenses-header::after {
            content: "";
            position: absolute;
            width: 240px;
            height: 240px;
            left: -90px;
            top: -135px;
            border-radius: 50%;
            background: rgba(239, 68, 68, 0.13);
          }

          .expenses-header-content {
            position: relative;
            z-index: 1;
          }

          .expenses-header h1 {
            margin: 0;
            font-size: 29px;
          }

          .expenses-header p {
            margin: 8px 0 0;
            color: var(--text-secondary);
          }

          .expenses-add-button {
            position: relative;
            z-index: 1;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 9px;
            min-height: 45px;
            padding: 11px 18px;
            border: 1px solid rgba(248, 113, 113, 0.42);
            border-radius: 11px;
            background:
              linear-gradient(
                135deg,
                #dc2626,
                #ef4444
              );
            color: white;
            font-size: 15px;
            font-weight: 800;
            cursor: pointer;
            box-shadow:
              0 10px 25px
              rgba(220, 38, 38, 0.24);
          }

          .expenses-stats-grid {
            display: grid;
            grid-template-columns:
              repeat(
                5,
                minmax(150px, 1fr)
              );
            gap: 13px;
            margin-top: 18px;
          }

          .expenses-stat-card {
            padding: 17px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-medium);
            background: var(--bg-card);
            box-shadow:
              0 8px 24px
              rgba(0, 0, 0, 0.14);
          }

          .expenses-stat-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 10px;
          }

          .expenses-stat-label {
            color: var(--text-secondary);
            font-size: 13px;
          }

          .expenses-stat-icon {
            width: 39px;
            height: 39px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 11px;
            background: var(--expense-stat-soft);
            color: var(--expense-stat-color);
          }

          .expenses-stat-value {
            margin-top: 13px;
            color: var(--expense-stat-color);
            font-size: 23px;
            font-weight: 800;
          }

          .expense-stat-red {
            --expense-stat-color: #f87171;
            --expense-stat-soft: rgba(239, 68, 68, 0.14);
          }

          .expense-stat-blue {
            --expense-stat-color: #60a5fa;
            --expense-stat-soft: rgba(59, 130, 246, 0.14);
          }

          .expense-stat-purple {
            --expense-stat-color: #c084fc;
            --expense-stat-soft: rgba(168, 85, 247, 0.14);
          }

          .expense-stat-yellow {
            --expense-stat-color: #facc15;
            --expense-stat-soft: rgba(250, 204, 21, 0.14);
          }

          .expense-stat-green {
            --expense-stat-color: #4ade80;
            --expense-stat-soft: rgba(34, 197, 94, 0.14);
          }

          .expenses-message {
            margin-top: 16px;
            padding: 14px 16px;
            border-radius: 11px;
            border: 1px solid var(--message-border);
            background: var(--message-background);
            color: var(--message-color);
          }

          .expenses-message-success {
            --message-border: rgba(34, 197, 94, 0.26);
            --message-background: rgba(34, 197, 94, 0.1);
            --message-color: #86efac;
          }

          .expenses-message-warning {
            --message-border: rgba(245, 158, 11, 0.28);
            --message-background: rgba(245, 158, 11, 0.1);
            --message-color: #fde68a;
          }

          .expenses-message-edit {
            --message-border: rgba(59, 130, 246, 0.28);
            --message-background: rgba(59, 130, 246, 0.1);
            --message-color: #bfdbfe;
          }

          .expenses-form-section,
          .expenses-list-section {
            margin-top: 18px;
            padding: 21px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-large);
            background: var(--bg-card);
            box-shadow: var(--shadow-card);
          }

          .expenses-form-section {
            border-color: rgba(239, 68, 68, 0.2);
            background:
              linear-gradient(
                135deg,
                rgba(59, 27, 40, 0.96),
                rgba(18, 25, 43, 0.98)
              );
          }

          .expenses-form-header,
          .expenses-list-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 15px;
            flex-wrap: wrap;
            margin-bottom: 20px;
          }

          .expenses-form-header h2,
          .expenses-list-header h2 {
            margin: 0;
            font-size: 21px;
          }

          .expenses-form-close {
            width: 38px;
            height: 38px;
            border: 1px solid var(--border-main);
            border-radius: 10px;
            background: rgba(148, 163, 184, 0.08);
            color: white;
            cursor: pointer;
          }

          .expenses-form-grid {
            display: grid;
            grid-template-columns:
              repeat(
                2,
                minmax(220px, 1fr)
              );
            gap: 15px;
          }

          .expenses-form-field {
            display: flex;
            flex-direction: column;
          }

          .expenses-form-full {
            grid-column: 1 / -1;
          }

          .expenses-form-field label {
            margin-bottom: 7px;
            color: var(--text-secondary);
            font-size: 14px;
            font-weight: 700;
          }

          .expenses-form-input {
            width: 100%;
            min-height: 44px;
            padding: 10px 12px;
            border: 1px solid var(--border-strong);
            border-radius: 10px;
            background: rgba(16, 21, 37, 0.94);
            color: white;
            font-size: 15px;
          }

          textarea.expenses-form-input {
            min-height: 95px;
            resize: vertical;
          }

          .expenses-calculation-box {
            padding: 14px;
            border: 1px solid rgba(59, 130, 246, 0.25);
            border-radius: 11px;
            background: rgba(59, 130, 246, 0.09);
            color: #bfdbfe;
          }

          .expenses-calculation-box strong {
            color: #ffffff;
          }

          .payer-options {
            display: grid;
            grid-template-columns:
              repeat(
                2,
                minmax(200px, 1fr)
              );
            gap: 10px;
          }

          .payer-option {
            position: relative;
            display: flex;
            align-items: center;
            gap: 11px;
            min-height: 68px;
            padding: 12px;
            border: 1px solid var(--border-main);
            border-radius: 11px;
            background: rgba(16, 21, 37, 0.72);
            cursor: pointer;
          }

          .payer-option.active {
            border-color: rgba(239, 68, 68, 0.42);
            background: rgba(239, 68, 68, 0.1);
          }

          .payer-option input {
            position: absolute;
            opacity: 0;
          }

          .payer-option-icon {
            width: 39px;
            height: 39px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            border-radius: 10px;
            background: rgba(148, 163, 184, 0.08);
            font-size: 18px;
          }

          .payer-option strong {
            display: block;
            font-size: 13px;
          }

          .payer-option small {
            display: block;
            margin-top: 3px;
            color: var(--text-muted);
            font-size: 11px;
          }

          .treatment-options {
            display: grid;
            grid-template-columns:
              repeat(
                3,
                minmax(170px, 1fr)
              );
            gap: 10px;
          }

          .treatment-option {
            position: relative;
            min-height: 88px;
            padding: 12px;
            border: 1px solid var(--border-main);
            border-radius: 11px;
            background: rgba(16, 21, 37, 0.72);
            cursor: pointer;
          }

          .treatment-option.active {
            border-color: rgba(250, 204, 21, 0.4);
            background: rgba(250, 204, 21, 0.09);
          }

          .treatment-option input {
            position: absolute;
            opacity: 0;
          }

          .treatment-option strong {
            display: block;
            margin-top: 5px;
            font-size: 13px;
          }

          .treatment-option small {
            display: block;
            margin-top: 5px;
            color: var(--text-muted);
            font-size: 11px;
            line-height: 1.5;
          }

          .rate-information {
            padding: 14px;
            border: 1px solid var(--rate-border);
            border-radius: 11px;
            background: var(--rate-background);
            color: var(--rate-color);
          }

          .rate-found {
            --rate-border: rgba(59, 130, 246, 0.25);
            --rate-background: rgba(59, 130, 246, 0.09);
            --rate-color: #bfdbfe;
          }

          .rate-missing {
            --rate-border: rgba(245, 158, 11, 0.27);
            --rate-background: rgba(245, 158, 11, 0.09);
            --rate-color: #fde68a;
          }

          .expenses-form-actions {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
            margin-top: 20px;
          }

          .expenses-save-button,
          .expenses-cancel-button {
            min-height: 44px;
            padding: 10px 18px;
            border-radius: 10px;
            color: white;
            font-size: 15px;
            font-weight: 800;
            cursor: pointer;
          }

          .expenses-save-button {
            border: 1px solid rgba(248, 113, 113, 0.38);
            background:
              linear-gradient(
                135deg,
                #dc2626,
                #ef4444
              );
          }

          .expenses-cancel-button {
            border: 1px solid var(--border-main);
            background: rgba(148, 163, 184, 0.09);
          }

          .expenses-list-title {
            display: flex;
            align-items: center;
            gap: 11px;
          }

          .expenses-list-icon {
            width: 42px;
            height: 42px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 12px;
            background: rgba(239, 68, 68, 0.13);
            font-size: 20px;
          }

          .expenses-list-title p {
            margin: 4px 0 0;
            color: var(--text-muted);
            font-size: 12px;
          }

          .expenses-filters {
            display: flex;
            align-items: center;
            gap: 9px;
            flex-wrap: wrap;
          }

          .expenses-filter-input,
          .expenses-month-button {
            min-height: 42px;
            padding: 9px 12px;
            border: 1px solid var(--border-strong);
            border-radius: 10px;
            background: rgba(16, 21, 37, 0.92);
            color: white;
            font-size: 14px;
          }

          .expenses-search {
            min-width: 210px;
          }

          .expenses-month-button {
            cursor: pointer;
          }

          .expenses-cards-list {
            display: flex;
            flex-direction: column;
            gap: 12px;
          }

          .expense-card {
            position: relative;
            overflow: hidden;
            display: grid;
            grid-template-columns:
              minmax(250px, 1.4fr)
              minmax(210px, 1fr)
              minmax(170px, 0.8fr)
              auto;
            align-items: center;
            gap: 15px;
            padding: 17px;
            border: 1px solid var(--border-main);
            border-radius: var(--radius-medium);
            background:
              linear-gradient(
                135deg,
                rgba(48, 24, 36, 0.88),
                rgba(15, 22, 38, 0.94)
              );
          }

          .expense-card-main {
            display: flex;
            align-items: flex-start;
            gap: 12px;
          }

          .expense-card-icon {
            width: 46px;
            height: 46px;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-shrink: 0;
            border-radius: 13px;
            background: rgba(239, 68, 68, 0.13);
            color: #f87171;
            font-size: 22px;
          }

          .expense-card h3 {
            margin: 0;
            font-size: 16px;
          }

          .expense-card p {
            margin: 5px 0 0;
            color: var(--text-muted);
            font-size: 12px;
            line-height: 1.5;
          }

          .expense-category-badge,
          .expense-treatment-badge {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            margin-top: 7px;
            padding: 5px 8px;
            border-radius: 999px;
            font-size: 10px;
          }

          .expense-category-badge {
            border: 1px solid rgba(59, 130, 246, 0.24);
            background: rgba(59, 130, 246, 0.09);
            color: #bfdbfe;
          }

          .expense-treatment-badge {
            border: 1px solid var(--badge-border);
            background: var(--badge-background);
            color: var(--badge-color);
          }

          .treatment-towerFund {
            --badge-border: rgba(59, 130, 246, 0.24);
            --badge-background: rgba(59, 130, 246, 0.09);
            --badge-color: #bfdbfe;
          }

          .treatment-reimbursable {
            --badge-border: rgba(250, 204, 21, 0.24);
            --badge-background: rgba(250, 204, 21, 0.09);
            --badge-color: #fde68a;
          }

          .treatment-contribution {
            --badge-border: rgba(34, 197, 94, 0.24);
            --badge-background: rgba(34, 197, 94, 0.09);
            --badge-color: #86efac;
          }

          .treatment-deductProfit {
            --badge-border: rgba(168, 85, 247, 0.24);
            --badge-background: rgba(168, 85, 247, 0.09);
            --badge-color: #d8b4fe;
          }

          .expense-card-details {
            color: var(--text-secondary);
            font-size: 12px;
            line-height: 1.7;
          }

          .expense-card-details strong {
            color: var(--text-main);
          }

          .expense-card-amount {
            text-align: center;
          }

          .expense-card-amount strong {
            display: block;
            color: #f87171;
            font-size: 20px;
          }

          .expense-card-amount small {
            display: block;
            margin-top: 5px;
            color: var(--text-muted);
          }

          .expense-card-actions {
            display: flex;
            gap: 7px;
          }

          .expense-edit-button,
          .expense-delete-button {
            min-height: 38px;
            padding: 8px 11px;
            border-radius: 9px;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
          }

          .expense-edit-button {
            border: 1px solid rgba(250, 204, 21, 0.23);
            background: rgba(250, 204, 21, 0.09);
            color: #fde68a;
          }

          .expense-delete-button {
            border: 1px solid rgba(239, 68, 68, 0.23);
            background: rgba(239, 68, 68, 0.09);
            color: #fca5a5;
          }

          .expenses-empty {
            padding: 35px 20px;
            border: 1px dashed var(--border-strong);
            border-radius: var(--radius-medium);
            background: rgba(16, 21, 37, 0.5);
            text-align: center;
            color: var(--text-muted);
          }

          @media (max-width: 1200px) {
            .expenses-stats-grid {
              grid-template-columns:
                repeat(
                  3,
                  minmax(150px, 1fr)
                );
            }

            .expense-card {
              grid-template-columns:
                minmax(230px, 1.3fr)
                minmax(200px, 1fr)
                minmax(160px, 0.8fr);
            }

            .expense-card-actions {
              grid-column: 1 / -1;
              justify-content: flex-end;
            }
          }

          @media (max-width: 750px) {
            .expenses-header {
              padding: 18px;
            }

            .expenses-header h1 {
              font-size: 24px;
            }

            .expenses-add-button {
              width: 100%;
            }

            .expenses-stats-grid {
              grid-template-columns:
                repeat(
                  2,
                  minmax(135px, 1fr)
                );
            }

            .expenses-form-section,
            .expenses-list-section {
              padding: 15px;
            }

            .expenses-form-grid {
              grid-template-columns: 1fr;
            }

            .expenses-form-full {
              grid-column: auto;
            }

            .payer-options,
            .treatment-options {
              grid-template-columns: 1fr;
            }

            .expenses-filters {
              width: 100%;
            }

            .expenses-filter-input,
            .expenses-month-button {
              width: 100%;
              min-width: 0;
            }

            .expense-card {
              display: flex;
              flex-direction: column;
              align-items: stretch;
            }

            .expense-card-amount {
              padding: 12px 0;
              border-top: 1px solid var(--border-main);
              border-bottom: 1px solid var(--border-main);
              text-align: right;
            }

            .expense-card-actions {
              justify-content: stretch;
            }

            .expense-edit-button,
            .expense-delete-button {
              flex: 1;
            }
          }

          @media (max-width: 390px) {
            .expenses-stats-grid {
              grid-template-columns: 1fr;
            }
          }
        `}
      </style>

      <section className="expenses-header">
        <div className="expenses-header-content">
          <h1>
            💸 إدارة المصروفات
          </h1>

          <p>
            تسجيل كامل لتكاليف الطاقة
            والصيانة والعمال والفنيين
            والسيارات وحماية المواقع
          </p>
        </div>

        <button
          type="button"
          className="expenses-add-button"
          onClick={openNewForm}
        >
          ＋ إضافة مصروف جديد
        </button>
      </section>

      <section className="expenses-stats-grid">
        <div className="expenses-stat-card expense-stat-red">
          <div className="expenses-stat-top">
            <span className="expenses-stat-label">
              إجمالي الدولار
            </span>

            <span className="expenses-stat-icon">
              $
            </span>
          </div>

          <div className="expenses-stat-value">
            {formatNumber(
              filteredUSD
            )}{" "}
            USD
          </div>
        </div>

        <div className="expenses-stat-card expense-stat-blue">
          <div className="expenses-stat-top">
            <span className="expenses-stat-label">
              إجمالي الليرة
            </span>

            <span className="expenses-stat-icon">
              SYP
            </span>
          </div>

          <div className="expenses-stat-value">
            {formatNumber(
              filteredSYP
            )}{" "}
            SYP
          </div>
        </div>

        <div className="expenses-stat-card expense-stat-purple">
          <div className="expenses-stat-top">
            <span className="expenses-stat-label">
              دفعها الصندوق
            </span>

            <span className="expenses-stat-icon">
              💼
            </span>
          </div>

          <div className="expenses-stat-value">
            {filteredFundCount}
          </div>
        </div>

        <div className="expenses-stat-card expense-stat-yellow">
          <div className="expenses-stat-top">
            <span className="expenses-stat-label">
              دفعها الشركاء
            </span>

            <span className="expenses-stat-icon">
              👤
            </span>
          </div>

          <div className="expenses-stat-value">
            {filteredPartnerCount}
          </div>
        </div>

        <div className="expenses-stat-card expense-stat-green">
          <div className="expenses-stat-top">
            <span className="expenses-stat-label">
              مستحق إرجاعها
            </span>

            <span className="expenses-stat-icon">
              ↩
            </span>
          </div>

          <div className="expenses-stat-value">
            {reimbursableCount}
          </div>
        </div>
      </section>

      {message && (
        <div
          className={`expenses-message ${
            message.includes("⚠️")
              ? "expenses-message-warning"
              : message.includes("✏️")
              ? "expenses-message-edit"
              : "expenses-message-success"
          }`}
        >
          {message}
        </div>
      )}

      {formOpen && (
        <section className="expenses-form-section">
          <div className="expenses-form-header">
            <h2>
              {editingId
                ? "✏️ تعديل المصروف"
                : "➕ تسجيل مصروف تفصيلي"}
            </h2>

            <button
              type="button"
              className="expenses-form-close"
              onClick={closeForm}
            >
              ✕
            </button>
          </div>

          <div className="expenses-form-grid">
            <div className="expenses-form-field">
              <label>
                البرج *
              </label>

              <select
                value={towerId}
                onChange={(event) => {
                  setTowerId(
                    event.target.value
                  );

                  setPayerPartnerId("");
                  setMessage("");
                }}
                className="expenses-form-input"
              >
                <option value="">
                  اختر البرج
                </option>

                {towers.map((tower) => (
                  <option
                    key={tower.id}
                    value={tower.id}
                  >
                    {tower.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="expenses-form-field">
              <label>
                تاريخ المصروف *
              </label>

              <input
                type="date"
                value={date}
                onChange={(event) =>
                  setDate(
                    event.target.value
                  )
                }
                className="expenses-form-input"
              />
            </div>

            <div className="expenses-form-field">
              <label>
                التصنيف الرئيسي *
              </label>

              <select
                value={mainCategory}
                onChange={(event) => {
                  setMainCategory(
                    event.target.value
                  );

                  setItemName("");
                  setMessage("");
                }}
                className="expenses-form-input"
              >
                <option value="">
                  اختر التصنيف
                </option>

                {Object.keys(
                  expenseCategories
                ).map((categoryName) => (
                  <option
                    key={categoryName}
                    value={categoryName}
                  >
                    {categoryName}
                  </option>
                ))}
              </select>
            </div>

            <div className="expenses-form-field">
              <label>
                بند المصروف *
              </label>

              <input
                type="text"
                list="expenseItems"
                value={itemName}
                onChange={(event) => {
                  setItemName(
                    event.target.value
                  );

                  setMessage("");
                }}
                placeholder="مثال: إنفلتر، وقود سيارات، أجور عمال..."
                className="expenses-form-input"
              />

              <datalist id="expenseItems">
                {itemOptions.map(
                  (savedItem) => (
                    <option
                      key={savedItem}
                      value={savedItem}
                    />
                  )
                )}
              </datalist>
            </div>

            <div className="expenses-form-field expenses-form-full">
              <label>
                وصف القطعة أو العمل
              </label>

              <textarea
                value={description}
                onChange={(event) =>
                  setDescription(
                    event.target.value
                  )
                }
                placeholder="مثال: تركيب إنفلتر 10 كيلو مع التمديدات والقاطع والهاوس..."
                className="expenses-form-input"
              />
            </div>

            <div className="expenses-form-field">
              <label>
                الكمية
              </label>

              <input
                type="number"
                min="0"
                step="any"
                value={quantity}
                onChange={(event) =>
                  handleQuantityChange(
                    event.target.value
                  )
                }
                className="expenses-form-input"
              />
            </div>

            <div className="expenses-form-field">
              <label>
                وحدة القياس
              </label>

              <input
                type="text"
                list="expenseUnits"
                value={unit}
                onChange={(event) =>
                  setUnit(
                    event.target.value
                  )
                }
                className="expenses-form-input"
              />

              <datalist id="expenseUnits">
                {unitOptions.map(
                  (savedUnit) => (
                    <option
                      key={savedUnit}
                      value={savedUnit}
                    />
                  )
                )}
              </datalist>
            </div>

            <div className="expenses-form-field">
              <label>
                سعر الوحدة
              </label>

              <input
                type="number"
                min="0"
                step="any"
                value={unitPrice}
                onChange={(event) =>
                  handleUnitPriceChange(
                    event.target.value
                  )
                }
                placeholder="سعر القطعة أو اليوم أو اللتر"
                className="expenses-form-input"
              />
            </div>

            <div className="expenses-form-field">
              <label>
                العملة *
              </label>

              <select
                value={currency}
                onChange={(event) =>
                  setCurrency(
                    event.target.value
                  )
                }
                className="expenses-form-input"
              >
                <option value="USD">
                  دولار أمريكي USD
                </option>

                <option value="SYP">
                  ليرة سورية SYP
                </option>
              </select>
            </div>

            <div className="expenses-form-field expenses-form-full">
              <div className="expenses-calculation-box">
                الكمية:{" "}
                <strong>
                  {formatNumber(quantity)}
                </strong>{" "}
                {unit}
                {" × "}
                سعر الوحدة:{" "}
                <strong>
                  {formatNumber(unitPrice)}
                </strong>{" "}
                {currency}
                {" = "}

                <strong>
                  {formatNumber(
                    calculatedAmount
                  )}{" "}
                  {currency}
                </strong>
              </div>
            </div>

            <div className="expenses-form-field">
              <label>
                المبلغ الإجمالي النهائي *
              </label>

              <input
                type="number"
                min="0"
                step="any"
                value={amount}
                onChange={(event) =>
                  setAmount(
                    event.target.value
                  )
                }
                placeholder="المبلغ الكامل"
                className="expenses-form-input"
              />
            </div>

            <div className="expenses-form-field">
              <label>
                طريقة الدفع
              </label>

              <select
                value={paymentMethod}
                onChange={(event) =>
                  setPaymentMethod(
                    event.target.value
                  )
                }
                className="expenses-form-input"
              >
                {paymentMethods.map(
                  (method) => (
                    <option
                      key={method}
                      value={method}
                    >
                      {method}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="expenses-form-field">
              <label>
                اسم المورد أو العامل أو الفني
              </label>

              <input
                type="text"
                value={supplierName}
                onChange={(event) =>
                  setSupplierName(
                    event.target.value
                  )
                }
                placeholder="اسم المحل، المورد، العامل، الفني أو المهندس"
                className="expenses-form-input"
              />
            </div>

            <div className="expenses-form-field">
              <label>
                رقم الفاتورة أو السند
              </label>

              <input
                type="text"
                value={invoiceNumber}
                onChange={(event) =>
                  setInvoiceNumber(
                    event.target.value
                  )
                }
                placeholder="مثال: INV-105"
                className="expenses-form-input"
              />
            </div>

            <div className="expenses-form-field expenses-form-full">
              <label>
                من دفع المصروف؟ *
              </label>

              <div className="payer-options">
                <label
                  className={`payer-option ${
                    payerType ===
                    "towerFund"
                      ? "active"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    checked={
                      payerType ===
                      "towerFund"
                    }
                    onChange={() => {
                      setPayerType(
                        "towerFund"
                      );

                      setPayerPartnerId("");
                    }}
                  />

                  <span className="payer-option-icon">
                    💼
                  </span>

                  <span>
                    <strong>
                      صندوق البرج
                    </strong>

                    <small>
                      تم دفع المصروف من رصيد الصندوق
                    </small>
                  </span>
                </label>

                <label
                  className={`payer-option ${
                    payerType ===
                    "partner"
                      ? "active"
                      : ""
                  }`}
                >
                  <input
                    type="radio"
                    checked={
                      payerType ===
                      "partner"
                    }
                    onChange={() =>
                      setPayerType(
                        "partner"
                      )
                    }
                  />

                  <span className="payer-option-icon">
                    👤
                  </span>

                  <span>
                    <strong>
                      أحد الشركاء
                    </strong>

                    <small>
                      دفع الشريك من ماله الخاص
                    </small>
                  </span>
                </label>
              </div>
            </div>

            {payerType ===
              "partner" && (
              <>
                <div className="expenses-form-field expenses-form-full">
                  <label>
                    الشريك الذي دفع *
                  </label>

                  <select
                    value={
                      payerPartnerId
                    }
                    onChange={(event) =>
                      setPayerPartnerId(
                        event.target.value
                      )
                    }
                    className="expenses-form-input"
                  >
                    <option value="">
                      اختر الشريك
                    </option>

                    {partnersForSelectedTower.map(
                      (partner) => (
                        <option
                          key={partner.id}
                          value={partner.id}
                        >
                          {partner.name}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="expenses-form-field expenses-form-full">
                  <label>
                    طريقة احتساب المبلغ على الشريك
                  </label>

                  <div className="treatment-options">
                    <label
                      className={`treatment-option ${
                        paymentTreatment ===
                        "reimbursable"
                          ? "active"
                          : ""
                      }`}
                    >
                      <input
                        type="radio"
                        checked={
                          paymentTreatment ===
                          "reimbursable"
                        }
                        onChange={() =>
                          setPaymentTreatment(
                            "reimbursable"
                          )
                        }
                      />

                      <span>↩</span>

                      <strong>
                        مستحق للشريك
                      </strong>

                      <small>
                        يعيد الصندوق المبلغ كاملًا للشريك.
                      </small>
                    </label>

                    <label
                      className={`treatment-option ${
                        paymentTreatment ===
                        "contribution"
                          ? "active"
                          : ""
                      }`}
                    >
                      <input
                        type="radio"
                        checked={
                          paymentTreatment ===
                          "contribution"
                        }
                        onChange={() =>
                          setPaymentTreatment(
                            "contribution"
                          )
                        }
                      />

                      <span>🤝</span>

                      <strong>
                        مساهمة إضافية
                      </strong>

                      <small>
                        مساهمة غير مستردة ولا تصبح دينًا.
                      </small>
                    </label>

                    <label
                      className={`treatment-option ${
                        paymentTreatment ===
                        "deductProfit"
                          ? "active"
                          : ""
                      }`}
                    >
                      <input
                        type="radio"
                        checked={
                          paymentTreatment ===
                          "deductProfit"
                        }
                        onChange={() =>
                          setPaymentTreatment(
                            "deductProfit"
                          )
                        }
                      />

                      <span>📉</span>

                      <strong>
                        خصم من الأرباح
                      </strong>

                      <small>
                        يُخصم المبلغ من أرباح الشريك لاحقًا.
                      </small>
                    </label>
                  </div>
                </div>
              </>
            )}

            <div className="expenses-form-field expenses-form-full">
              <label>
                سعر الصرف المحفوظ
              </label>

              {currentRate.value > 0 ? (
                <div className="rate-information rate-found">
                  تم العثور على{" "}
                  {getRateTypeName(
                    currentRate.type
                  )}{" "}
                  بتاريخ{" "}
                  {formatDate(
                    currentRate.date
                  )}
                  :{" "}

                  <strong>
                    {formatNumber(
                      currentRate.value,
                      6
                    )}{" "}
                    SYP لكل 1 USD
                  </strong>
                </div>
              ) : (
                <div className="rate-information rate-missing">
                  لا يوجد سعر صرف محفوظ لهذا التاريخ أو قبله.
                </div>
              )}
            </div>

            <div className="expenses-form-field expenses-form-full">
              <label>
                ملاحظات إضافية
              </label>

              <textarea
                value={notes}
                onChange={(event) =>
                  setNotes(
                    event.target.value
                  )
                }
                placeholder="تفاصيل الاتفاق، مكان الشراء، مدة العمل أو أي معلومات إضافية"
                className="expenses-form-input"
              />
            </div>
          </div>

          <div className="expenses-form-actions">
            <button
              type="button"
              className="expenses-save-button"
              onClick={saveExpense}
            >
              {editingId
                ? "💾 حفظ التعديلات"
                : "💾 تسجيل المصروف"}
            </button>

            <button
              type="button"
              className="expenses-cancel-button"
              onClick={closeForm}
            >
              إلغاء
            </button>
          </div>
        </section>
      )}

      <section className="expenses-list-section">
        <div className="expenses-list-header">
          <div className="expenses-list-title">
            <div className="expenses-list-icon">
              💸
            </div>

            <div>
              <h2>
                سجل المصروفات التفصيلي
              </h2>

              <p>
                يظهر{" "}
                {filteredExpenses.length}{" "}
                من أصل{" "}
                {expenses.length} عملية
              </p>
            </div>
          </div>

          <div className="expenses-filters">
            <input
              type="search"
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
              placeholder="🔍 بحث..."
              className="expenses-filter-input expenses-search"
            />

            <select
              value={towerFilter}
              onChange={(event) =>
                setTowerFilter(
                  event.target.value
                )
              }
              className="expenses-filter-input"
            >
              <option value="all">
                جميع الأبراج
              </option>

              {towers.map((tower) => (
                <option
                  key={tower.id}
                  value={tower.id}
                >
                  {tower.name}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(event) =>
                setCategoryFilter(
                  event.target.value
                )
              }
              className="expenses-filter-input"
            >
              <option value="all">
                جميع التصنيفات
              </option>

              {Object.keys(
                expenseCategories
              ).map((categoryName) => (
                <option
                  key={categoryName}
                  value={categoryName}
                >
                  {categoryName}
                </option>
              ))}
            </select>

            <select
              value={payerFilter}
              onChange={(event) =>
                setPayerFilter(
                  event.target.value
                )
              }
              className="expenses-filter-input"
            >
              <option value="all">
                جميع الدافعين
              </option>

              <option value="towerFund">
                صندوق البرج
              </option>

              <option value="partner">
                الشركاء
              </option>
            </select>

            <input
              type="month"
              value={monthFilter}
              onChange={(event) =>
                setMonthFilter(
                  event.target.value
                )
              }
              className="expenses-filter-input"
            />

            <button
              type="button"
              className="expenses-month-button"
              onClick={() =>
                setMonthFilter("")
              }
            >
              كل الشهور
            </button>
          </div>
        </div>

        {filteredExpenses.length ===
        0 ? (
          <div className="expenses-empty">
            <div
              style={{
                fontSize: 42,
              }}
            >
              💸
            </div>

            <h3>
              لا توجد مصروفات مطابقة
            </h3>

            <p>
              أضف مصروفًا جديدًا أو غيّر خيارات البحث والتصفية.
            </p>
          </div>
        ) : (
          <div className="expenses-cards-list">
            {filteredExpenses.map(
              (expense) => {
                const savedTreatment =
                  getSavedTreatment(
                    expense
                  );

                return (
                  <article
                    key={expense.id}
                    className="expense-card"
                  >
                    <div className="expense-card-main">
                      <div className="expense-card-icon">
                        ↗
                      </div>

                      <div>
                        <h3>
                          {getSavedItemName(
                            expense
                          )}
                        </h3>

                        <p>
                          {expense.towerName ||
                            "برج غير معروف"}{" "}
                          •{" "}
                          {formatDate(
                            expense.date
                          )}
                        </p>

                        <span className="expense-category-badge">
                          {getSavedCategory(
                            expense
                          )}
                        </span>

                        {expense.description && (
                          <p>
                            {expense.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="expense-card-details">
                      <div>
                        الكمية:{" "}
                        <strong>
                          {formatNumber(
                            expense.quantity ||
                              1
                          )}{" "}
                          {expense.unit ||
                            "قطعة"}
                        </strong>
                      </div>

                      {Number(
                        expense.unitPrice ||
                          0
                      ) > 0 && (
                        <div>
                          سعر الوحدة:{" "}
                          <strong>
                            {formatNumber(
                              expense.unitPrice
                            )}{" "}
                            {expense.currency}
                          </strong>
                        </div>
                      )}

                      <div>
                        المورد أو العامل:{" "}
                        <strong>
                          {expense.supplierName ||
                            "غير محدد"}
                        </strong>
                      </div>

                      <div>
                        طريقة الدفع:{" "}
                        <strong>
                          {expense.paymentMethod ||
                            "غير محددة"}
                        </strong>
                      </div>

                      {expense.invoiceNumber && (
                        <div>
                          رقم الفاتورة:{" "}
                          <strong>
                            {
                              expense.invoiceNumber
                            }
                          </strong>
                        </div>
                      )}

                      <div>
                        الدافع:{" "}
                        <strong>
                          {getPayerName(
                            expense
                          )}
                        </strong>
                      </div>

                      <span
                        className={`expense-treatment-badge treatment-${savedTreatment}`}
                      >
                        {
                          treatmentIcons[
                            savedTreatment
                          ]
                        }{" "}
                        {treatmentShortNames[
                          savedTreatment
                        ]}
                      </span>
                    </div>

                    <div className="expense-card-amount">
                      <strong>
                        {formatNumber(
                          expense.amount
                        )}{" "}
                        {expense.currency}
                      </strong>

                      {Number(
                        expense.exchangeRateValue ||
                          0
                      ) > 0 && (
                        <small>
                          الصرف:{" "}
                          {formatNumber(
                            expense.exchangeRateValue,
                            4
                          )}
                        </small>
                      )}
                    </div>

                    <div className="expense-card-actions">
                      <button
                        type="button"
                        className="expense-edit-button"
                        onClick={() =>
                          editExpense(
                            expense
                          )
                        }
                      >
                        ✏️ تعديل
                      </button>

                      <button
                        type="button"
                        className="expense-delete-button"
                        onClick={() =>
                          deleteExpense(
                            expense
                          )
                        }
                      >
                        🗑️ حذف
                      </button>
                    </div>
                  </article>
                );
              }
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default Expenses;