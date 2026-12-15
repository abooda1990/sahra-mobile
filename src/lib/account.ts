import { createContext, use } from "react";
import * as SecureStore from "expo-secure-store";
import type { Account } from "./api";

//the account is kept encrypted by the phone.
const storageKey = "sahra.account";

export async function loadAccount(): Promise<Account | null> {
  try {
    const raw = await SecureStore.getItem(storageKey);
    return raw ? (JSON.parse(raw) as Account) : null;
  } catch {
    return null;
  }
}

export function saveAccount(account : Account): Promise<void>{
    return SecureStore.setItemAsync(storageKey , JSON.stringify(account));
}

export function forgetAccount(): Promise<void>{
    return SecureStore.deleteItemAsync(storageKey);
}

//AccountContext gives every screen the signed-in account and away to change it
type AccountState ={
    account : Account | null ;
    setAccount : (account : Account | null) => void ;
}

export const AccountContext = createContext<AccountState>({
    account : null,
    setAccount:()=>{},

})

// useAccount is the account is a screen that is shown only after login 
export function useAccount(): Account{
    const {account} = use(AccountContext);
    if (!account) throw new Error("useAccount outside the signed-in screens");
    return account
}