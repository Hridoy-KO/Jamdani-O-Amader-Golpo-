import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Alert
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { supabase } from "./supabase";
import { bdtToInr, inrToBdt, formatNumber } from "./rates";

const C = {
  maroon: "#4A1212",
  red: "#EE4B2B",
  paper: "#FFFFFF",
  tint: "#FBEFEC",
  line: "#E8D5D0",
  muted: "#8A6A66",
};

const TOP_PAD = Platform.OS === "ios" ? 58 : (StatusBar.currentHeight || 24) + 16;

/* ---------- shared pieces ---------- */

function Logo({ size }) {
  return (
    <Image
      source={require("./assets/logo.png")}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 2,
        borderColor: C.line,
        backgroundColor: "#fff",
      }}
      resizeMode="cover"
    />
  );
}

function Header({ title, onBack }) {
  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={onBack} style={styles.backBtn} hitSlop={12}>
        <Text style={styles.backText}>‹ Back</Text>
      </TouchableOpacity>
      <Logo size={72} />
      <Text style={styles.screenTitle}>{title}</Text>
    </View>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await Clipboard.setStringAsync(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <TouchableOpacity style={[styles.btn, copied && styles.btnDone]} onPress={copy}>
      <Text style={styles.btnText}>{copied ? "Copied" : "Copy text"}</Text>
    </TouchableOpacity>
  );
}

const num = (s) => parseFloat(String(s).replace(/,/g, "")) || 0;

/* ---------- Home ---------- */

function Home({ go }) {
  return (
    <ScrollView contentContainerStyle={styles.homeWrap}>
      <Logo size={190} />
      <Text style={styles.homeTitle}>জামদানি ও আমাদের গল্প</Text>

      <View style={{ width: "100%", marginTop: 32 }}>
        <View style={{ flexDirection: "row", gap: 12, width: "100%" }}>
          <TouchableOpacity
            style={[styles.card, { flex: 1 }]}
            onPress={() => go("bdt2inr")}
          >
            <Text style={styles.cardTitle}>BDT → INR</Text>
            <Text style={styles.cardSub}>Taka to Rupee</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.card, { flex: 1 }]}
            onPress={() => go("inr2bdt")}
          >
            <Text style={styles.cardTitle}>INR → BDT</Text>
            <Text style={styles.cardSub}>Rupee to Taka</Text>
          </TouchableOpacity>
        </View>

        <View style={{ flexDirection: "row", gap: 12, width: "100%" }}>
          

          
        </View>

        <TouchableOpacity style={[styles.card, styles.cardAccent]} onPress={() => go("booking")}>
          <Text style={[styles.cardTitle, { color: "#fff" }]}>Booking confirmed</Text>
          
        </TouchableOpacity>

        <TouchableOpacity style={[styles.card, styles.cardAccent]} onPress={() => go("order")}>
          <Text style={[styles.cardTitle, { color: "#fff" }]}>Order confirmation</Text>
          
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

/* ---------- Converter ---------- */

function Converter({ mode, onBack }) {
  const isBdt = mode === "bdt2inr";
  const [value, setValue] = useState("");
  const amount = num(value);

  let out = null;
  if (amount > 0) out = isBdt ? bdtToInr(amount) : inrToBdt(amount);

  const fromCur = isBdt ? "BDT" : "INR";
  const toCur = isBdt ? "INR" : "BDT";

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Header title={`${fromCur} to ${toCur}`} onBack={onBack} />

        <Text style={styles.label}>Amount in {fromCur}</Text>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={setValue}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor={C.muted}
        />

        {out && (
          <View style={styles.resultBox}>
            <Text style={styles.resultLabel}>{toCur}</Text>
            <Text style={styles.resultValue}>{formatNumber(out.result)}</Text>
            {!out.exact && (
              <Text style={styles.note}>
                This amount is between two rates in your list, so it is estimated from the nearest ones.
              </Text>
            )}
            <View style={{ marginTop: 14 }}>
              <CopyButton text={String(Math.round(out.result))} />
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* ---------- Booking confirmed ---------- */

function buildMessage(price, adv) {
  const p = num(price);
  const a = num(adv);
  const due = p - a;

  return `Booking confirmed.
Product price: ${p}
Delivery charge : free
Adv: ${a}
Due bill : ${due}
Thanks for your order 💜
1.বুকিং করার পরে কোন ভাবেই শাড়ি চেঞ্জ করা যাবে না। মানে নতুন কিছু বা অন্য কোনটা দেখে ভালো লাগলো, তখন বুকিং করা শাড়ি চেঞ্জ করে নতুন/ অন্যটা নিতে পারবেন না। সেক্ষেত্রে বুকিং মানি অফেরতযোগ্য।
2.বুকিং করার পরে কোনভাবেই সেই বুকিং অর্ডার ক্যান্সেল করা যাবে না। সেক্ষেত্রেও বুকিং মানি অফেরতযোগ্য।`;
}

function Booking({ onBack }) {
  const [price, setPrice] = useState("");
  const [adv, setAdv] = useState("");

  const ready = num(price) > 0 && num(adv) > 0;
  const message = ready ? buildMessage(price, adv) : "";

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Header title="Booking confirmed" onBack={onBack} />

        <Text style={styles.label}>Product price</Text>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          keyboardType="numeric"
          placeholder="22000"
          placeholderTextColor={C.muted}
        />

 

        <Text style={styles.label}>Advance</Text>
        <TextInput
          style={styles.input}
          value={adv}
          onChangeText={setAdv}
          keyboardType="numeric"
          placeholder="11000"
          placeholderTextColor={C.muted}
        />

        {ready ? (
          <View style={{ marginTop: 22 }}>
            <View style={styles.msgBox}>
              <Text selectable style={styles.msgText}>
                {message}
              </Text>
            </View>
            <View style={{ marginTop: 14 }}>
              <CopyButton text={message} />
            </View>
          </View>
        ) : (
          <Text style={styles.note}>Enter the product price and advance to see the message.</Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}


/* ---------- Order Confirmation ---------- */


function OrderConfirmation({ onBack }) {
  const [price, setPrice] = useState("");
  const [adv, setAdv] = useState("");
  const [courier, setCourier] = useState("রবিন ভাই");
  const [finishOption, setFinishOption] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("inside");
  const deliveryTime = deliveryArea === "inside"
    ? "1-2 days"
    : "2-3 days";


  const p = num(price);
  const a = num(adv);

  const finishingCharge = finishOption === "pico"
    ? 300
    : finishOption === "tassel"
      ? 600
      : 0;

  const totalProductPrice = p + finishingCharge;
  const cash = totalProductPrice - a;

  const ready = price.trim() !== "" && adv.trim() !== ""
    && p > 0 && a >= 0 && a <= totalProductPrice;

  const courierMessage = courier.includes("স্টেডফাস্ট")
    || courier.toLowerCase().includes("steadfast")
    ? "📌 স্টেডফাস্ট কুরিয়ার ডেলিভারি দিবে।"
    : `📌 রবিন ভাই ডেলিভারি দিবেন\n+880 1741-183988`;

  const message = `Order confirmed.
Paid parcel

Product price : ${totalProductPrice.toLocaleString("en-IN")}
Delivery charge : free
Adv: ${a.toLocaleString("en-IN")}
Cash on bill : ${cash.toLocaleString("en-IN")}
Delivery time: ${deliveryTime}

Thanks for your order 💜

আপনার অর্ডার টি কনফার্ম করা হয়েছে।

👉ডিফেক্ট ( ছেড়া, ফাটা ) ছাড়া কোনো প্রোডাক্ট চেইঞ্জ, ক্যান্সেল অথবা কোন প্রোডাক্ট রিটার্ন হবে না।

👉 কালার ইস্যুতে, ব্যক্তিগত পছন্দ-অপছন্দ ইস্যুতে কোন প্রোডাক্ট ক্যান্সেল অথবা রিটার্ন হবে না। ডিভাইস টু ডিভাইস কালার সামান্য উনিশ বিশ হতে পারে।

👉কাইন্ডলি ডেলিভারি ম্যান থাকাকালীন ডেলিভারি ম্যান এর সামনেই আপনার প্রোডাক্ট টি চেক করে নিবেন।

👉 কোন সমস্যা থাকলে ডেলিভারি ম্যান থাকাকালীন আমাদের কে অবশ্যই কল দিয়ে জানাবেন।

ধন্যবাদ। 🙏

${courierMessage}

📌শাড়ি পাবার পর পলির মুখ খুলে বা পলি থেকে খুলে রাখবেন। আমাদের প্যাকেজিংসহ শাড়ি রেখে দিবেন না।

📌খুব টাইট করে ব্লাউজ বানানো বা টাইট করে শাড়ি না পরা ভালো।`;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.body}
        keyboardShouldPersistTaps="handled"
      >
        <Header title="Order Confirmation" onBack={onBack} />

        <Text style={styles.label}>Product price (BDT)</Text>
        <TextInput
          style={styles.input}
          value={price}
          onChangeText={setPrice}
          keyboardType="numeric"
          placeholder="22000"
          placeholderTextColor={C.muted}
        />

        <Text style={styles.label}>Advance (BDT)</Text>
        <TextInput
          style={styles.input}
          value={adv}
          onChangeText={setAdv}
          keyboardType="numeric"
          placeholder="11000"
          placeholderTextColor={C.muted}
        />

        <Text style={styles.label}>Cash on bill (Auto calculated)</Text>
        <View style={styles.resultBox}>
          <Text style={styles.resultValue}>
            ৳{ready ? cash.toLocaleString("en-IN") : "0"}
          </Text>
        </View>

        <Text style={styles.label}>Fall & Finishing</Text>
        <View style={{ flexDirection: "row", gap: 10, width: "100%" }}>
          <View style={{ flex: 1 }}>
            <View style={[styles.card, {
              padding: 12,
              height: 145,
              justifyContent: "space-between"
            }]}>
              <TouchableOpacity
                onPress={() => setFinishOption(
                  finishOption === "pico" ? "" : "pico"
                )}
              >
                <Text
                  style={[styles.cardTitle, { fontSize: 13 }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {finishOption === "pico" ? "🔘" : "⚪"} Fall, Pico
                </Text>
                <Text style={[styles.cardSub, { fontSize: 12 }]}>
                  +৳300
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ flex: 1 }}>
            <View style={[styles.card, {
              padding: 12,
              height: 145,
              justifyContent: "space-between"
            }]}>
              <TouchableOpacity
                onPress={() => setFinishOption(
                  finishOption === "tassel" ? "" : "tassel"
                )}
              >
                <Text
                  style={[styles.cardTitle, { fontSize: 13 }]}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {finishOption === "tassel" ? "🔘" : "⚪"} Fall, Pico, Tassel
                </Text>
                <Text style={[styles.cardSub, { fontSize: 12 }]}>
                  +৳600
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: 10, width: "100%" }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Delivery location</Text>
            <View style={[styles.card, { padding: 12, height: 145, justifyContent: "space-between" }]}>
              <TouchableOpacity
                onPress={() => setDeliveryArea("inside")}
              >
                <Text style={[styles.cardTitle, { fontSize: 13 }]} numberOfLines={1} adjustsFontSizeToFit>
                  {deliveryArea === "inside" ? "🔘" : "⚪"} Inside Dhaka
                </Text>
                <Text style={[styles.cardSub, { fontSize: 12 }]}>
                  1-2 days
                </Text>
              </TouchableOpacity>

              <View style={{ height: 16 }} />

              <TouchableOpacity
                onPress={() => setDeliveryArea("outside")}
              >
                <Text style={[styles.cardTitle, { fontSize: 13 }]} numberOfLines={1} adjustsFontSizeToFit>
                  {deliveryArea === "outside" ? "🔘" : "⚪"} Outside Dhaka
                </Text>
                <Text style={[styles.cardSub, { fontSize: 12 }]}>
                  2-3 days
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Courier selection</Text>
            <View style={[styles.card, { padding: 12, height: 145, justifyContent: "space-between" }]}>
              <TouchableOpacity
                onPress={() => setCourier("রবিন ভাই")}
              >
                <Text style={[styles.cardTitle, { fontSize: 13 }]} numberOfLines={1} adjustsFontSizeToFit>
                  {courier === "রবিন ভাই" ? "🔘" : "⚪"} Robin Bhai
                </Text>
                <Text style={[styles.cardSub, { fontSize: 12 }]}>
                  01741-183988
                </Text>
              </TouchableOpacity>

              <View style={{ height: 16 }} />

              <TouchableOpacity
                onPress={() => setCourier("স্টেডফাস্ট")}
              >
                <Text style={[styles.cardTitle, { fontSize: 13 }]} numberOfLines={1} adjustsFontSizeToFit>
                  {courier === "স্টেডফাস্ট" ? "🔘" : "⚪"} Steadfast
                </Text>
                <Text style={[styles.cardSub, { fontSize: 12 }]}>
                  Courier service
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {ready ? (
          <View style={{ marginTop: 22 }}>
            <View style={styles.msgBox}>
              <Text selectable style={styles.msgText}>
                {message}
              </Text>            </View>
            <View style={{ marginTop: 14 }}>
              <CopyButton text={message} />
            </View>
          </View>
        ) : (
          <Text style={styles.note}>
            Enter product price and advance. Advance cannot exceed product price.
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/* ---------- Root ---------- */

/* ---------- Root ---------- */

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!email.trim() || !password) {
      Alert.alert("Missing information", "Enter your email and password.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (error) {
      Alert.alert("Login failed", error.message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.header}>
          <Logo size={120} />
          <Text style={styles.screenTitle}>Jamdani Business</Text>
          <Text style={styles.note}>Team Login</Text>
        </View>

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="Enter your email"
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="Enter your password"
          secureTextEntry
        />

        <TouchableOpacity
          style={[styles.btn, { marginTop: 24 }]}
          onPress={login}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Log in</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home");
  const [session, setSession] = useState(null);
  const [role, setRole] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;

    async function checkRole() {
      if (!session) {
        setRole(null);
        return;
      }

      const { data, error } = await supabase
        .from("team_members")
        .select("role")
        .eq("user_id", session.user.id)
        .single();

      if (!active) return;

      if (error || !data) {
        Alert.alert("Access denied", "Your account is not assigned to the team.");
        await supabase.auth.signOut();
        setRole(null);
      } else {
        setRole(data.role);
      }
    }

    checkRole();

    return () => {
      active = false;
    };
  }, [session]);

  const back = () => setScreen("home");

  if (checking) {
    return (
      <View style={[styles.root, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color={C.maroon} />
      </View>
    );
  }

  if (!session || !role) {
    return (
      <View style={styles.root}>
        <StatusBar barStyle="dark-content" backgroundColor={C.paper} />
        <Login />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar barStyle="dark-content" backgroundColor={C.paper} />

      <TouchableOpacity
        onPress={() => supabase.auth.signOut()}
        style={{ alignSelf: "flex-end", padding: 12 }}
      >
        <Text style={{ color: C.red, fontWeight: "700" }}>Log out</Text>
      </TouchableOpacity>

      {screen === "home" && <Home go={setScreen} />}
      {(screen === "bdt2inr" || screen === "inr2bdt") && (
        <Converter mode={screen} onBack={back} />
      )}
      {screen === "booking" && <Booking onBack={back} />}
      {screen === "order" && <OrderConfirmation onBack={back} />}
    </View>
  );
}

/* ---------- styles ---------- */

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.paper, paddingTop: TOP_PAD },
  homeWrap: { alignItems: "center", padding: 24, paddingBottom: 48 },
  homeTitle: { marginTop: 18, fontSize: 24, fontWeight: "700", color: C.maroon, textAlign: "center" },

  card: {
    backgroundColor: C.tint,
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 22,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.line,
  },
  cardAccent: { backgroundColor: C.red, borderColor: C.red },
  cardTitle: { fontSize: 20, fontWeight: "700", color: C.maroon },
  cardSub: { fontSize: 14, color: C.muted, marginTop: 2 },

  body: { padding: 22, paddingBottom: 60 },
  header: { alignItems: "center", marginBottom: 22 },
  backBtn: { alignSelf: "flex-start", marginBottom: 6 },
  backText: { fontSize: 18, color: C.red, fontWeight: "600" },
  screenTitle: { marginTop: 12, fontSize: 24, fontWeight: "700", color: C.maroon },

  label: { fontSize: 15, color: C.maroon, marginTop: 16, marginBottom: 6, fontWeight: "600" },
  input: {
    borderWidth: 1.5,
    borderColor: C.line,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 22,
    color: C.maroon,
    backgroundColor: "#fff",
  },

  resultBox: {
    marginTop: 26,
    padding: 20,
    borderRadius: 16,
    backgroundColor: C.tint,
    borderWidth: 1,
    borderColor: C.line,
  },
  resultLabel: { fontSize: 14, color: C.muted, fontWeight: "600" },
  resultValue: { fontSize: 44, fontWeight: "800", color: C.red, marginTop: 2 },
  note: { fontSize: 13, color: C.muted, marginTop: 10, lineHeight: 18 },

  msgBox: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: C.tint,
    borderWidth: 1,
    borderColor: C.line,
  },
  msgText: { fontSize: 16, color: C.maroon, lineHeight: 24 },

  btn: { backgroundColor: C.maroon, borderRadius: 12, paddingVertical: 15, alignItems: "center" },
  btnDone: { backgroundColor: "#2E7D4F" },
  btnText: { color: "#fff", fontSize: 17, fontWeight: "700" },
});
