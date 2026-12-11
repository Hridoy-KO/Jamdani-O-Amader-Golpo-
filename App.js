import React, { useState } from "react";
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
} from "react-native";
import * as Clipboard from "expo-clipboard";
import { bdtToInr, inrToBdt, formatNumber } from "./rates";
import PAYMENT_TEXT from "./paymentDetails.local";

const C = {
  maroon: "#F6EBE0",   // Primary text
  red: "#B64F2A",      // Button fills
  redText: "#E88A5F",  // Links and accent text
  gold: "#D9A441",     // Heritage highlights
  paper: "#14100F",    // App background
  tint: "#211815",     // Cards and surfaces
  line: "#3E2C26",     // Borders and dividers
  muted: "#B9A79B",    // Secondary text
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
        backgroundColor: C.tint,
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
      <Logo size={58} />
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
      <View style={styles.logoFrame}>
        <Logo size={170} />
      </View>
      <Text style={styles.homeTitle}>জামদানি ও আমাদের গল্প</Text>

      <View style={styles.heritageDivider}>
        <View style={styles.dividerLine} />
        <View style={styles.dividerDiamond} />
        <View style={styles.dividerLine} />
      </View>

      <View style={{ width: "100%", marginTop: 26 }}>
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


        <TouchableOpacity style={[styles.card, styles.cardAccent]} onPress={() => go("confirmation")}>
          <Text style={[styles.cardTitle, { color: "#fff" }]}>Confirmation</Text>
          </TouchableOpacity>

        <TouchableOpacity style={[styles.card, styles.cardAccent]} onPress={() => go("payment")}>
          <Text style={[styles.cardTitle, { color: "#fff" }]}>Payment</Text>
          </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.card,
            {
              backgroundColor: "#FFFFFF",
              borderColor: "#FF6600",
              borderWidth: 1,
              alignItems: "center",
              justifyContent: "center"
            }
          ]}
          onPress={() => go("fedex")}
        >
          <Text style={{ fontSize: 25, fontWeight: "900" }}>
            <Text style={{ color: "#4D148C" }}>Fed</Text>
            <Text style={{ color: "#FF6600" }}>Ex</Text>
          </Text>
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
  const [otherCost, setOtherCost] = useState("");
  const [showOtherCost, setShowOtherCost] = useState(false);
  const [courier, setCourier] = useState("রবিন ভাই");
  const [finishOption, setFinishOption] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("inside");
  const deliveryTime = num(otherCost) > 0
    ? "5-7 days"
    : deliveryArea === "inside"
      ? "1-2 days"
      : "2-3 days";

  const [customerRaw, setCustomerRaw] = useState("");


  const p = num(price);
  const a = num(adv);
  const o = num(otherCost);

  const finishingCharge = finishOption === "pico"
    ? 300
    : finishOption === "tassel"
      ? 600
      : 0;

  const totalProductPrice = p + finishingCharge;
  const cash = totalProductPrice + o - a;
  const customerOutput = customerRaw +
    (/\r?\n$/.test(customerRaw) ? "" : "\n") +
    `\nBill: ${(totalProductPrice + o).toLocaleString("en-IN")}-${a.toLocaleString("en-IN")}=${cash.toLocaleString("en-IN")}`;

  const ready = price.trim() !== "" && adv.trim() !== ""
    && p > 0 && a >= 0 && o >= 0 && a <= totalProductPrice + o;

  const courierMessage = courier.includes("স্টেডফাস্ট")
    || courier.toLowerCase().includes("steadfast")
    ? "📌 স্টেডফাস্ট কুরিয়ার ডেলিভারি দিবে।"
    : `📌 রবিন ভাই ডেলিভারি দিবেন\n+880 1741-183988`;

  const message = `Order confirmed.
Paid parcel

Product price : ${totalProductPrice.toLocaleString("en-IN")}
Delivery charge : ${o > 0 ? o.toLocaleString("en-IN") : "free"}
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

${o > 0 ? "" : courierMessage}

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

        <View style={{ flexDirection: "row", gap: 10, width: "100%" }}>
          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Price</Text>
            <TextInput
              style={styles.input}
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              placeholder="22000"
              placeholderTextColor={C.muted}
            />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={styles.label}>Advance</Text>
            <TextInput
              style={styles.input}
              value={adv}
              onChangeText={setAdv}
              keyboardType="numeric"
              placeholder="11000"
              placeholderTextColor={C.muted}
            />
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setShowOtherCost(!showOtherCost)}
          style={[styles.card, {
            marginTop: 10,
            padding: 13,
            alignItems: "center",
          }]}
        >
          <Text style={styles.cardTitle}>
            {showOtherCost ? "− Others" : "+ Others"}
          </Text>
        </TouchableOpacity>

        {showOtherCost && (
          <View style={{ marginTop: 8 }}>
            <Text style={styles.label}>Other cost</Text>
            <TextInput
              style={styles.input}
              value={otherCost}
              onChangeText={setOtherCost}
              keyboardType="numeric"
              placeholder="Enter additional cost"
              placeholderTextColor={C.muted}
            />
          </View>
        )}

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
              padding: 8,
              height: 78,
              justifyContent: "center",
              alignItems: "center"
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
              padding: 8,
              height: 78,
              justifyContent: "center",
              alignItems: "center"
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

        {num(otherCost) <= 0 && (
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
                  {num(otherCost) > 0 ? "5-7 days" : "1-2 days"}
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
                  {num(otherCost) > 0 ? "5-7 days" : "2-3 days"}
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
        )}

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
          <Text style={styles.note}>
            Enter product price and advance. Advance cannot exceed product price.
          </Text>
        )}

        {/* Customer Details */}
       <View style={{ marginTop: 28 }}>
         <Text style={styles.cardTitle}>Customer Details</Text>
         <Text style={styles.note}>
           Paste the customer's details. The original text will remain unchanged.
         </Text>

         <TextInput
           style={[styles.input, {
             minHeight: 145,
             fontSize: 16,
             lineHeight: 24,
             textAlignVertical: "top",
           }]}
           value={customerRaw}
           onChangeText={setCustomerRaw}
           multiline
           placeholder={"Paste customer details here"}
           placeholderTextColor={C.muted}
         />

         {customerRaw.trim() !== "" && (
           <>
             {ready ? (
               <>
                 <Text style={styles.label}>Customer details & bill</Text>
                 <View style={styles.msgBox}>
                   <Text selectable style={styles.msgText}>
                     {customerOutput}
                   </Text>
                 </View>
                 <View style={{ marginTop: 14 }}>
                   <CopyButton text={customerOutput} />
                 </View>
               </>
             ) : (
               <Text style={styles.note}>
                 Enter a valid product price and advance to generate the bill.
               </Text>
             )}
           </>
         )}
       </View>
     </ScrollView>
    </KeyboardAvoidingView>
  );
}



/* ---------- Payment ---------- */


const PAYMENT_PEOPLE = [
  { id: "nayma", name: "Nayma Sultana" },
  { id: "selim", name: "Selim Hossain" },
  { id: "shuvo", name: "Shuvo" },
  { id: "piplu", name: "Piplu Azam" },
];

function PaymentMenu({ onBack, go }) {
  const brandText = {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "900",
    letterSpacing: 0.25,
    textAlign: "center",
  };

  const buttonStyle = {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 76,
    paddingVertical: 18,
    borderWidth: 1,
  };

  return (
    <ScrollView contentContainerStyle={styles.body}>
      <Header title="Payment" onBack={onBack} />

      <TouchableOpacity
        style={[
          styles.card,
          buttonStyle,
          { backgroundColor: "#E2136E", borderColor: "#E2136E" },
        ]}
        onPress={() => go("payment-bkash")}
      >
        <Text style={brandText}>Bkash Payment</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.card,
          buttonStyle,
          { backgroundColor: "#173B67", borderColor: "#D9A441" },
        ]}
        onPress={() => go("payment-bank")}
      >
        <Text style={brandText}>Bank</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.card,
          buttonStyle,
          { backgroundColor: "#E2136E", borderColor: "#E2136E" },
        ]}
        onPress={() => go("payment-sendmoney")}
      >
        <Text style={brandText}>Bkash Send Money</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.card,
          buttonStyle,
          { backgroundColor: "#F6921E", borderColor: "#F6921E" },
        ]}
        onPress={() => go("payment-nogod")}
      >
        <Text style={brandText}>Nogod</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function PaymentAccounts({ onBack, title, type, go }) {
  const isBank = type === "bank";
  return (
    <ScrollView contentContainerStyle={styles.body}>
      <Header title={title} onBack={onBack} />
      {PAYMENT_PEOPLE.map((person) => (
        <TouchableOpacity key={person.id} style={styles.card} onPress={() => go(`${type}-${person.id}`)}>
          <Text style={styles.cardTitle}>{person.name}</Text>
          <Text style={styles.cardSub}>{isBank ? "Bank account details" : "Personal Bkash details"}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

function PaymentDetail({ onBack, title, text }) {
  return (
    <ScrollView contentContainerStyle={styles.body}>
      <Header title={title} onBack={onBack} />
      <View style={styles.msgBox}>
        <Text selectable style={styles.msgText}>{text}</Text>
      </View>
      <View style={{ marginTop: 14 }}>
        <CopyButton text={text} />
      </View>
    </ScrollView>
  );
}

/* ---------- FedEx Shipping Calculator ---------- */

function FedExScreen({ onBack }) {
  const rates = {
    Singapore: {
      "0.5": 3035, "1": 3820, "1.5": 4740, "2": 5480,
      "2.5": 6590, "3": 7420, "3.5": 8350, "4": 9270,
      "4.5": 10320, "5": 11830
    },
    Dubai: {
      "0.5": 3780, "1": 4650, "1.5": 5750, "2": 6920,
      "2.5": 7930, "3": 8860, "3.5": 9790, "4": 10620,
      "4.5": 11470, "5": 12320
    },
    USA: { "0.5": 4600, "1": 5800 },
    Canada: { "0.5": 4600, "1": 5800 },
    UK: { "0.5": 4600, "1": 5600 },
    Australia: { "0.5": 4600, "1": 5600 }
  };

  const [country, setCountry] = useState("Singapore");
  const [weight, setWeight] = useState("0.5");
  const [copied, setCopied] = useState(false);

  const weights = Object.keys(rates[country]).sort((a, b) => parseFloat(a) - parseFloat(b));
  const price = rates[country][weight];

  const money = (amount) => "৳" + amount.toLocaleString("en-IN");

  const message =
    weight === "0.5"
      ? `FedEx shipping charge for 1 Half-silk ${money(price)} (0.5 KG)`
      : weight === "1"
        ? `FedEx shipping charge for 1 cotton / 2 Half-silk ${money(price)} (1.0 KG)`
        : `FedEx shipping charge for ${country} is ${money(price)} for ${weight} KG.`;

  const copyMessage = async () => {
    try {
      await Clipboard.setStringAsync(message);
      setCopied(true);
    } catch (error) {
      setCopied(false);
    }
  };

  const card = {
    backgroundColor: "#211815",
    borderColor: "#49352D",
    borderWidth: 1,
    borderRadius: 15,
    padding: 16,
    marginBottom: 16
  };

  const chip = (active) => ({
    backgroundColor: active ? "#4D148C" : "#30231E",
    borderColor: active ? "#FF6600" : "#6A4938",
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 15,
    margin: 4
  });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: "#14100F" }}
      contentContainerStyle={{ padding: 20, paddingBottom: 45 }}
    >
      <TouchableOpacity onPress={onBack} style={{ marginBottom: 22 }}>
        <Text style={{ color: "#E88A5F", fontSize: 16, fontWeight: "700" }}>
          ← Back to Home
        </Text>
      </TouchableOpacity>

      <View style={{ alignItems: "center", marginBottom: 24 }}>
        <Text style={{ fontSize: 34, fontWeight: "900" }}>
          <Text style={{ color: "#4D148C" }}>Fed</Text>
          <Text style={{ color: "#FF6600" }}>Ex</Text>
        </Text>
        <Text style={{ color: "#F6EBE0", fontSize: 21, fontWeight: "800", marginTop: 8 }}>
          Shipping Calculator
        </Text>
        <Text style={{ color: "#B9A79B", marginTop: 5 }}>
          International shipping charges
        </Text>
      </View>

      <View style={card}>
        <Text style={{ color: "#F6EBE0", fontSize: 16, fontWeight: "700", marginBottom: 12 }}>
          Select destination
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {Object.keys(rates).map((name) => (
            <TouchableOpacity
              key={name}
              style={chip(country === name)}
              onPress={() => {
                setCountry(name);
                setWeight("0.5");
                setCopied(false);
              }}
            >
              <Text style={{ color: "#F6EBE0", fontWeight: "700" }}>{name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={card}>
        <Text style={{ color: "#F6EBE0", fontSize: 16, fontWeight: "700", marginBottom: 12 }}>
          Select parcel weight
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {weights.map((kg) => (
            <TouchableOpacity
              key={kg}
              style={chip(weight === kg)}
              onPress={() => {
                setWeight(kg);
                setCopied(false);
              }}
            >
              <Text style={{ color: "#F6EBE0", fontWeight: "700" }}>{kg} KG</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={{
        backgroundColor: "#30231E",
        borderColor: "#D9A441",
        borderWidth: 1,
        borderRadius: 16,
        padding: 22,
        alignItems: "center",
        marginBottom: 18
      }}>
        <Text style={{ color: "#B9A79B", fontSize: 14 }}>FedEx shipping charge</Text>
        <Text style={{ color: "#D9A441", fontSize: 34, fontWeight: "900", marginTop: 8 }}>
          {money(price)}
        </Text>
        <Text style={{ color: "#F6EBE0", marginTop: 8 }}>
          {country} · {weight} KG
        </Text>
      </View>

      <View style={card}>
        <Text style={{ color: "#F6EBE0", fontWeight: "700", marginBottom: 12 }}>
          Copy message
        </Text>
        <Text style={{ color: "#D8C8BD", lineHeight: 23 }}>{message}</Text>

        <TouchableOpacity
          onPress={copyMessage}
          style={{
            backgroundColor: "#4D148C",
            borderColor: "#FF6600",
            borderWidth: 1,
            borderRadius: 12,
            padding: 15,
            alignItems: "center",
            marginTop: 18
          }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "800", fontSize: 16 }}>
            {copied ? "Copied!" : "Copy Message"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

/* ---------- Root ---------- */

export default function App() {
  const [screen, setScreen] = useState("home");
  const back = () => {
    if (screen === "payment-bank" || screen === "payment-sendmoney" ||
        screen === "payment-bkash" || screen === "payment-nogod") {
      setScreen("payment");
    } else if (screen.startsWith("bank-")) {
      setScreen("payment-bank");
    } else if (screen.startsWith("sendMoney-")) {
      setScreen("payment-sendmoney");
    } else if (screen === "booking" || screen === "order") {
      setScreen("confirmation");
    } else {
      setScreen("home");
    }
  };

  const paymentGo = (next) => setScreen(next);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={C.paper} />
      {screen === "home" && <Home go={setScreen} />}
      {(screen === "bdt2inr" || screen === "inr2bdt") && <Converter mode={screen} onBack={back} />}

      {screen === "confirmation" && (
        <ScrollView contentContainerStyle={styles.body}>
          <Header title="Confirmation" onBack={back} />
          <TouchableOpacity style={[styles.card, styles.cardAccent]} onPress={() => setScreen("booking")}>
            <Text style={[styles.cardTitle, { color: "#fff" }]}>Booking confirmed</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.card, styles.cardAccent]} onPress={() => setScreen("order")}>
            <Text style={[styles.cardTitle, { color: "#fff" }]}>Order confirmation</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {screen === "booking" && <Booking onBack={back} />}
      {screen === "order" && <OrderConfirmation onBack={back} />}
      {screen === "fedex" && <FedExScreen onBack={back} />}

      {screen === "payment" && <PaymentMenu onBack={back} go={paymentGo} />}
      {screen === "payment-bank" && <PaymentAccounts onBack={back} title="Bank" type="bank" go={paymentGo} />}
      {screen === "payment-sendmoney" && <PaymentAccounts onBack={back} title="Bkash Send Money" type="sendMoney" go={paymentGo} />}
      {screen === "payment-bkash" && <PaymentDetail onBack={back} title="Bkash Payment" text={PAYMENT_TEXT.bkash} />}
      {screen === "payment-nogod" && <PaymentDetail onBack={back} title="Nogod" text={PAYMENT_TEXT.nogod} />}

      {screen.startsWith("bank-") && (
        <PaymentDetail onBack={back} title={PAYMENT_PEOPLE.find(p => p.id === screen.slice(5))?.name || "Bank"} text={PAYMENT_TEXT.bank[screen.slice(5)]} />
      )}
      {screen.startsWith("sendMoney-") && (
        <PaymentDetail onBack={back} title={PAYMENT_PEOPLE.find(p => p.id === screen.slice(10))?.name || "Bkash Send Money"} text={PAYMENT_TEXT.sendMoney[screen.slice(10)]} />
      )}
    </View>
  );
}

/* ---------- styles ---------- */

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: C.paper,
    paddingTop: TOP_PAD,
  },

  homeWrap: {
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 22,
    paddingBottom: 56,
  },

  logoFrame: {
    padding: 5,
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: C.gold,
    backgroundColor: C.tint,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },

  heritageDivider: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 17,
    width: "58%",
  },

  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.gold,
    opacity: 0.65,
  },

  dividerDiamond: {
    width: 7,
    height: 7,
    backgroundColor: C.gold,
    transform: [{ rotate: "45deg" }],
  },

  homeTitle: {
    marginTop: 18,
    fontSize: 24,
    fontWeight: "800",
    color: C.maroon,
    textAlign: "center",
    letterSpacing: 0.3,
  },

  card: {
    backgroundColor: C.tint,
    borderRadius: 20,
    paddingVertical: 21,
    paddingHorizontal: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: C.line,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 2,
  },

  cardAccent: {
    backgroundColor: C.red,
    borderColor: C.gold,
    borderWidth: 1,
  },

  cardTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: C.maroon,
    letterSpacing: 0.25,
  },

  cardSub: {
    fontSize: 14,
    color: C.muted,
    marginTop: 5,
  },

  body: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 60,
  },

  header: {
    alignItems: "center",
    marginBottom: 22,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
  },

  backBtn: {
    position: "absolute",
    left: 0,
    top: 8,
    zIndex: 1,
    padding: 5,
  },

  backText: {
    fontSize: 16,
    color: C.redText,
    fontWeight: "700",
  },

  screenTitle: {
    marginTop: 10,
    fontSize: 23,
    fontWeight: "800",
    color: C.maroon,
    letterSpacing: 0.3,
  },

  label: {
    fontSize: 14,
    color: C.maroon,
    marginTop: 19,
    marginBottom: 8,
    fontWeight: "700",
    letterSpacing: 0.2,
  },

  input: {
    borderWidth: 1.4,
    borderColor: "#6A4938",
    borderRadius: 15,
    paddingHorizontal: 17,
    paddingVertical: 15,
    fontSize: 21,
    fontWeight: "600",
    color: C.maroon,
    backgroundColor: "#30231E",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.035,
    shadowRadius: 5,
    elevation: 1,
  },

  resultBox: {
    marginTop: 10,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 18,
    backgroundColor: C.tint,
    borderWidth: 1,
    borderColor: C.line,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 7,
    elevation: 2,
  },

  resultLabel: {
    fontSize: 14,
    color: C.muted,
    fontWeight: "700",
  },

  resultValue: {
    fontSize: 38,
    fontWeight: "900",
    color: C.redText,
    marginTop: 5,
    letterSpacing: 0.3,
  },

  note: {
    fontSize: 13,
    color: C.muted,
    marginTop: 12,
    lineHeight: 20,
  },

  msgBox: {
    padding: 18,
    borderRadius: 17,
    backgroundColor: C.tint,
    borderWidth: 1,
    borderColor: C.line,
  },

  msgText: {
    fontSize: 15,
    color: C.maroon,
    lineHeight: 25,
  },

  btn: {
    backgroundColor: C.red,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 20,
    alignItems: "center",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
  },

  btnDone: {
    backgroundColor: "#2E7D4F",
  },

  btnText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
});
