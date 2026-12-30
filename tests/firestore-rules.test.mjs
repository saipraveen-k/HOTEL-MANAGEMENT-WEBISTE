// Run with: npm run test:rules (needs Java for the Firestore emulator)
import { after, before, test } from "node:test";
import { readFileSync } from "node:fs";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";

let env, asha, ravi, admin;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-stayease",
    firestore: { rules: readFileSync("firestore.rules", "utf8") }
  });
  asha = env.authenticatedContext("asha").firestore();
  ravi = env.authenticatedContext("ravi").firestore();
  admin = env.authenticatedContext("boss", { role: "admin" }).firestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, "bookings/b1"), { userId: "asha", status: "pending", totalPrice: 5000 });
    await setDoc(doc(db, "payments/p1"), { userId: "asha", amount: 5000 });
    await setDoc(doc(db, "users/asha"), { role: "guest", name: "Asha" });
  });
});
after(() => env.cleanup());

test("guests see only their own bookings and payments", async () => {
  await assertSucceeds(getDoc(doc(asha, "bookings/b1")));
  await assertFails(getDoc(doc(ravi, "bookings/b1")));
  await assertFails(getDoc(doc(ravi, "payments/p1")));
  await assertSucceeds(getDoc(doc(admin, "payments/p1")));
});

test("guests can cancel a booking but not approve or reprice it", async () => {
  await assertFails(updateDoc(doc(asha, "bookings/b1"), { status: "approved" }));
  await assertFails(updateDoc(doc(asha, "bookings/b1"), { totalPrice: 1 }));
  await assertFails(updateDoc(doc(ravi, "bookings/b1"), { status: "cancelled" }));
  await assertSucceeds(updateDoc(doc(asha, "bookings/b1"), { status: "cancelled" }));
});

test("guests can't book for someone else or make themselves an admin", async () => {
  await assertFails(setDoc(doc(ravi, "bookings/b2"), { userId: "asha", status: "pending" }));
  await assertSucceeds(setDoc(doc(ravi, "bookings/b3"), { userId: "ravi", status: "pending" }));
  await assertFails(setDoc(doc(ravi, "users/ravi"), { role: "admin" }));
  await assertFails(updateDoc(doc(asha, "users/asha"), { role: "admin" }));
  await assertSucceeds(updateDoc(doc(asha, "users/asha"), { name: "Asha R" }));
});
