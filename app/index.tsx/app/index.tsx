import React, { useEffect, useState } from "react";
import {
  Alert, FlatList, Linking, SafeAreaView, Text,
  TextInput, TouchableOpacity, View
} from "react-native";
import { supabase, isSupabaseConfigured } from "../lib/supabase";

type Listing = {
  id: string;
  title: string;
  price: number;
  city: string;
  description: string;
  whatsapp?: string | null;
};

export default function Home() {
  const [lang, setLang] = useState<"ku" | "ar" | "en">("ku");
  const [items, setItems] = useState<Listing[]>([]);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [city, setCity] = useState("Erbil");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);

  const words = {
    ku: {
      name: "بازاڕی عێراق", search: "گەڕان لە کاڵاکان",
      add: "زیادکردنی کاڵا", title: "ناوی کاڵا",
      price: "نرخ بە دینار", city: "شار",
      desc: "وردەکاری", publish: "بڵاوکردنەوە",
      login: "چوونەژوورەوە بە ژمارەی مۆبایل",
      send: "ناردنی کۆد", verify: "پشتڕاستکردنەوە",
      contact: "پەیوەندی لە واتسئاپ",
      empty: "هێشتا هیچ کاڵایەک نییە."
    },
    ar: {
      name: "سوق العراق", search: "ابحث عن المنتجات",
      add: "إضافة منتج", title: "اسم المنتج",
      price: "السعر بالدينار", city: "المدينة",
      desc: "التفاصيل", publish: "نشر",
      login: "تسجيل الدخول برقم الهاتف",
      send: "إرسال الرمز", verify: "تأكيد",
      contact: "تواصل عبر واتساب",
      empty: "لا توجد منتجات بعد."
    },
    en: {
      name: "SOUQ IRAQ", search: "Search listings",
      add: "Add a listing", title: "Product title",
      price: "Price in IQD", city: "City",
      desc: "Description", publish: "Publish",
      login: "Sign in with phone", send: "Send code",
      verify: "Verify", contact: "Contact on WhatsApp",
      empty: "No listings yet."
    }
  }[lang];

  async function load() {
    if (!isSupabaseConfigured) return;
    const { data, error } = await supabase
      .from("listings")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) Alert.alert("Error", error.message);
    else if (data) setItems(data as Listing[]);
  }

  useEffect(() => {
    load();
  }, []);

  async function sendCode() {
    if (!isSupabaseConfigured)
      return Alert.alert("Setup required", "Configure Supabase first.");
    if (!phone.trim())
      return Alert.alert("Phone required", "Enter your phone number.");

    const { error } = await supabase.auth.signInWithOtp({
      phone: phone.trim()
    });

    if (error) Alert.alert("Error", error.message);
    else setSent(true);
  }

  async function verifyCode() {
    const { error } = await supabase.auth.verifyOtp({
      phone: phone.trim(),
      token: otp.trim(),
      type: "sms"
    });

    if (error) Alert.alert("Error", error.message);
    else Alert.alert("Success", "Phone verified");
  }

  async function publish() {
    if (!isSupabaseConfigured)
      return Alert.alert("Setup required", "Configure Supabase first.");

    if (!title.trim() || !price.trim() || !city.trim())
      return Alert.alert("Missing information", "Enter title, price and city.");

    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0)
      return Alert.alert("Invalid price", "Enter a valid price.");

    const { data: { user } } = await supabase.auth.getUser();

    if (!user)
      return Alert.alert("Sign in required", "Verify your phone first.");

    const { error } = await supabase.from("listings").insert({
      user_id: user.id,
      title: title.trim(),
      price: numericPrice,
      city: city.trim(),
      description: description.trim(),
      whatsapp: phone.trim() || null
    });

    if (error) Alert.alert("Error", error.message);
    else {
      setTitle("");
      setPrice("");
      setDescription("");
      await load();
      Alert.alert("Success", "Listing published.");
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f5f6f8", padding: 18 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 26, fontWeight: "800" }}>{words.name}</Text>

        <View style={{ flexDirection: "row", gap: 8 }}>
          {(["ku", "ar", "en"] as const).map(x => (
            <TouchableOpacity
              key={x}
              onPress={() => setLang(x)}
              style={{
                padding: 8,
                backgroundColor: lang === x ? "#111827" : "#e5e7eb",
                borderRadius: 8
              }}
            >
              <Text style={{ color: lang === x ? "white" : "#111827" }}>
                {x.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <Text style={{ color: "#6b7280", marginTop: 6 }}>{words.search}</Text>

      <View style={card}>
        <Text style={heading}>{words.login}</Text>
        <TextInput value={phone} onChangeText={setPhone}
          placeholder="+964..." keyboardType="phone-pad" style={input} />

        {sent && (
          <TextInput value={otp} onChangeText={setOtp}
            placeholder="SMS code" keyboardType="number-pad" style={input} />
        )}

        <TouchableOpacity style={button} onPress={sent ? verifyCode : sendCode}>
          <Text style={buttonText}>{sent ? words.verify : words.send}</Text>
        </TouchableOpacity>
      </View>

      <View style={card}>
        <Text style={heading}>{words.add}</Text>
        <TextInput value={title} onChangeText={setTitle}
          placeholder={words.title} style={input} />
        <TextInput value={price} onChangeText={setPrice}
          placeholder={words.price} keyboardType="numeric" style={input} />
        <TextInput value={city} onChangeText={setCity}
          placeholder={words.city} style={input} />
        <TextInput value={description} onChangeText={setDescription}
          placeholder={words.desc} style={input} />

        <TouchableOpacity style={button} onPress={publish}>
          <Text style={buttonText}>{words.publish}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        style={{ marginTop: 16 }}
        data={items}
        keyExtractor={x => x.id}
        ListEmptyComponent={<Text>{words.empty}</Text>}
        renderItem={({ item }) => (
          <View style={card}>
            <Text style={heading}>{item.title}</Text>
            <Text>{Number(item.price).toLocaleString()} IQD · {item.city}</Text>
            <Text>{item.description}</Text>

            {!!item.whatsapp && (
              <TouchableOpacity onPress={() =>
                Linking.openURL(
                  "https://wa.me/" + item.whatsapp!.replace(/\D/g, "")
                )
              }>
                <Text style={{ color: "#15803d", marginTop: 8 }}>
                  {words.contact}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const card = {
  backgroundColor: "white",
  padding: 14,
  borderRadius: 14,
  marginTop: 14
} as const;

const heading = {
  fontSize: 18,
  fontWeight: "700" as const,
  marginBottom: 10
};

const input = {
  backgroundColor: "#f3f4f6",
  padding: 12,
  borderRadius: 9,
  marginBottom: 9
} as const;

const button = {
  backgroundColor: "#111827",
  padding: 13,
  borderRadius: 9,
  alignItems: "center" as const
};

const buttonText = {
  color: "white",
  fontWeight: "700" as const
};
