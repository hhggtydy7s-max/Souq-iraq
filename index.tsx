import React, { useEffect, useState } from "react";
import { Alert, FlatList, Linking, SafeAreaView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { supabase } from "../lib/supabase";

type Listing = { id: string; title: string; price: number; city: string; description: string; whatsapp?: string };

export default function Home() {
  const [lang, setLang] = useState<"ku"|"ar"|"en">("ku");
  const [items, setItems] = useState<Listing[]>([]);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [city, setCity] = useState("Erbil");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  const words = {
    ku: {name:"بازاڕی عێراق", search:"گەڕان لە کاڵاکان", add:"زیادکردنی کاڵا", title:"ناوی کاڵا", price:"نرخ بە دینار", city:"شار", desc:"وردەکاری", publish:"بڵاوکردنەوە", login:"چوونەژوورەوە بە ژمارەی مۆبایل", send:"ناردنی کۆد", verify:"پشتڕاستکردنەوە", contact:"پەیوەندی لە واتسئاپ", empty:"هێشتا هیچ کاڵایەک نییە."},
    ar: {name:"سوق العراق", search:"ابحث عن المنتجات", add:"إضافة منتج", title:"اسم المنتج", price:"السعر بالدينار", city:"المدينة", desc:"التفاصيل", publish:"نشر", login:"تسجيل الدخول برقم الهاتف", send:"إرسال الرمز", verify:"تأكيد", contact:"تواصل عبر واتساب", empty:"لا توجد منتجات بعد."},
    en: {name:"SOUQ IRAQ", search:"Search listings", add:"Add a listing", title:"Product title", price:"Price in IQD", city:"City", desc:"Description", publish:"Publish", login:"Sign in with phone", send:"Send code", verify:"Verify", contact:"Contact on WhatsApp", empty:"No listings yet."}
  }[lang];

  async function load() {
    const { data, error } = await supabase.from("listings").select("*").order("created_at", {ascending:false});
    if (!error && data) setItems(data as Listing[]);
  }
  useEffect(() => { load(); }, []);

  async function sendCode() {
    const { error } = await supabase.auth.signInWithOtp({ phone });
    if (error) Alert.alert("Error", error.message); else setSent(true);
  }
  async function verifyCode() {
    const { error } = await supabase.auth.verifyOtp({ phone, token: otp, type: "sms" });
    if (error) Alert.alert("Error", error.message); else { setSessionReady(true); Alert.alert("Success", "Phone verified"); }
  }
  async function publish() {
    if (!title.trim() || !price.trim()) return Alert.alert("Missing information", "Enter title and price.");
    const { error } = await supabase.from("listings").insert({title, price:Number(price), city, description, whatsapp:phone || null});
    if (error) Alert.alert("Error", error.message);
    else { setTitle(""); setPrice(""); setDescription(""); await load(); Alert.alert("Success", "Listing published."); }
  }

  return <SafeAreaView style={{flex:1, backgroundColor:"#f5f6f8", padding:18}}>
    <View style={{flexDirection:"row", justifyContent:"space-between", alignItems:"center"}}>
      <Text style={{fontSize:26,fontWeight:"800",color:"#111827"}}>{words.name}</Text>
      <View style={{flexDirection:"row",gap:8}}>{(["ku","ar","en"] as const).map(x=><TouchableOpacity key={x} onPress={()=>setLang(x)} style={{padding:8,backgroundColor:lang===x?"#111827":"#e5e7eb",borderRadius:8}}><Text style={{color:lang===x?"white":"#111827"}}>{x.toUpperCase()}</Text></TouchableOpacity>)}</View>
    </View>
    <Text style={{color:"#6b7280",marginTop:6}}>{words.search}</Text>
    <View style={{backgroundColor:"white",padding:14,borderRadius:14,marginTop:18}}>
      <Text style={{fontSize:18,fontWeight:"700",marginBottom:12}}>{words.login}</Text>
      <TextInput value={phone} onChangeText={setPhone} placeholder="+964..." keyboardType="phone-pad" style={input}/>
      {sent && <TextInput value={otp} onChangeText={setOtp} placeholder="SMS code" keyboardType="number-pad" style={input}/>}
      <TouchableOpacity style={button} onPress={sent?verifyCode:sendCode}><Text style={buttonText}>{sent?words.verify:words.send}</Text></TouchableOpacity>
      {sessionReady && <Text style={{color:"green",marginTop:6}}>Phone verified</Text>}
    </View>
    <View style={{backgroundColor:"white",padding:14,borderRadius:14,marginTop:14}}>
      <Text style={{fontSize:18,fontWeight:"700",marginBottom:10}}>{words.add}</Text>
      <TextInput value={title} onChangeText={setTitle} placeholder={words.title} style={input}/>
      <TextInput value={price} onChangeText={setPrice} placeholder={words.price} keyboardType="numeric" style={input}/>
      <TextInput value={city} onChangeText={setCity} placeholder={words.city} style={input}/>
      <TextInput value={description} onChangeText={setDescription} placeholder={words.desc} style={input}/>
      <TouchableOpacity style={button} onPress={publish}><Text style={buttonText}>{words.publish}</Text></TouchableOpacity>
    </View>
    <FlatList style={{marginTop:16}} data={items} keyExtractor={x=>x.id} ListEmptyComponent={<Text style={{color:"#6b7280"}}>{words.empty}</Text>}
      renderItem={({item})=><View style={{backgroundColor:"white",padding:15,borderRadius:14,marginBottom:10}}>
        <Text style={{fontSize:17,fontWeight:"700"}}>{item.title}</Text><Text>{Number(item.price).toLocaleString()} IQD · {item.city}</Text><Text style={{color:"#6b7280"}}>{item.description}</Text>
        {!!item.whatsapp && <TouchableOpacity onPress={()=>Linking.openURL("https://wa.me/"+item.whatsapp.replace(/\D/g,""))}><Text style={{color:"#15803d",marginTop:8}}>{words.contact}</Text></TouchableOpacity>}
      </View>}/>
  </SafeAreaView>;
}
const input = {backgroundColor:"#f3f4f6",padding:12,borderRadius:9,marginBottom:9} as const;
const button = {backgroundColor:"#111827",padding:13,borderRadius:9,alignItems:"center" as const};
const buttonText = {color:"white",fontWeight:"700" as const};