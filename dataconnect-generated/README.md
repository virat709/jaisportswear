# Generated TypeScript README
This README will guide you through the process of using the generated JavaScript SDK package for the connector `default`. It will also provide examples on how to use your generated SDK to call your Data Connect queries and mutations.

***NOTE:** This README is generated alongside the generated SDK. If you make changes to this file, they will be overwritten when the SDK is regenerated.*

# Table of Contents
- [**Overview**](#generated-javascript-readme)
- [**Accessing the connector**](#accessing-the-connector)
  - [*Connecting to the local Emulator*](#connecting-to-the-local-emulator)
- [**Queries**](#queries)
  - [*ListProducts*](#listproducts)
  - [*ListProductsStaff*](#listproductsstaff)
  - [*GetProfileByFirebaseUid*](#getprofilebyfirebaseuid)
  - [*ListProfilesStaff*](#listprofilesstaff)
  - [*ListOrdersStaff*](#listordersstaff)
  - [*ListMyOrders*](#listmyorders)
  - [*ListRequestsStaff*](#listrequestsstaff)
  - [*ListMyRequests*](#listmyrequests)
  - [*ListDailySalesStaff*](#listdailysalesstaff)
  - [*ListSalesStaff*](#listsalesstaff)
  - [*ListCustomersStaff*](#listcustomersstaff)
  - [*ListStockMovementsStaff*](#liststockmovementsstaff)
- [**Mutations**](#mutations)
  - [*CreateProfile*](#createprofile)
  - [*UpdateProfileRole*](#updateprofilerole)
  - [*CreateProduct*](#createproduct)
  - [*UpdateProduct*](#updateproduct)
  - [*DeleteProduct*](#deleteproduct)
  - [*CreateProductCost*](#createproductcost)
  - [*UpdateProductCost*](#updateproductcost)
  - [*DeleteProductCost*](#deleteproductcost)
  - [*CreateOrder*](#createorder)
  - [*CreateOrderItem*](#createorderitem)
  - [*DecrementStock*](#decrementstock)
  - [*DeleteOrder*](#deleteorder)
  - [*DeleteOrderItem*](#deleteorderitem)
  - [*UpdateOrderStatus*](#updateorderstatus)
  - [*CreateRequest*](#createrequest)
  - [*UpdateRequestStatus*](#updaterequeststatus)
  - [*CreateDailySale*](#createdailysale)
  - [*UpdateDailySale*](#updatedailysale)
  - [*ReviewDailySale*](#reviewdailysale)
  - [*CreateSale*](#createsale)
  - [*CreateSaleItem*](#createsaleitem)
  - [*UpdateSale*](#updatesale)
  - [*DeleteSale*](#deletesale)
  - [*DeleteSaleItem*](#deletesaleitem)
  - [*CreateCustomer*](#createcustomer)
  - [*UpdateCustomer*](#updatecustomer)
  - [*CreateStockMovement*](#createstockmovement)

# Accessing the connector
A connector is a collection of Queries and Mutations. One SDK is generated for each connector - this SDK is generated for the connector `default`. You can find more information about connectors in the [Data Connect documentation](https://firebase.google.com/docs/data-connect#how-does).

You can use this generated SDK by importing from the package `@dataconnect/generated` as shown below. Both CommonJS and ESM imports are supported.

You can also follow the instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#set-client).

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
```

## Connecting to the local Emulator
By default, the connector will connect to the production service.

To connect to the emulator, you can use the following code.
You can also follow the emulator instructions from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#instrument-clients).

```typescript
import { connectDataConnectEmulator, getDataConnect } from 'firebase/data-connect';
import { connectorConfig } from '@dataconnect/generated';

const dataConnect = getDataConnect(connectorConfig);
connectDataConnectEmulator(dataConnect, 'localhost', 9399);
```

After it's initialized, you can call your Data Connect [queries](#queries) and [mutations](#mutations) from your generated SDK.

# Queries

There are two ways to execute a Data Connect Query using the generated Web SDK:
- Using a Query Reference function, which returns a `QueryRef`
  - The `QueryRef` can be used as an argument to `executeQuery()`, which will execute the Query and return a `QueryPromise`
- Using an action shortcut function, which returns a `QueryPromise`
  - Calling the action shortcut function will execute the Query and return a `QueryPromise`

The following is true for both the action shortcut function and the `QueryRef` function:
- The `QueryPromise` returned will resolve to the result of the Query once it has finished executing
- If the Query accepts arguments, both the action shortcut function and the `QueryRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Query
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `default` connector's generated functions to execute each query. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-queries).

## ListProducts
You can execute the `ListProducts` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listProducts(options?: ExecuteQueryOptions): QueryPromise<ListProductsData, undefined>;

interface ListProductsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListProductsData, undefined>;
}
export const listProductsRef: ListProductsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listProducts(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListProductsData, undefined>;

interface ListProductsRef {
  ...
  (dc: DataConnect): QueryRef<ListProductsData, undefined>;
}
export const listProductsRef: ListProductsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listProductsRef:
```typescript
const name = listProductsRef.operationName;
console.log(name);
```

### Variables
The `ListProducts` query has no variables.
### Return Type
Recall that executing the `ListProducts` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListProductsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListProductsData {
  products: ({
    id: UUIDString;
    name: string;
    category: string;
    sport: string;
    price: number;
    oldPrice?: number | null;
    rating?: number | null;
    reviews?: number | null;
    badge?: string | null;
    description?: string | null;
    image?: string | null;
    images?: string[] | null;
    stock?: number | null;
    stockTracked: boolean;
    offerPrice?: number | null;
    offerLabel?: string | null;
    offerStart?: DateString | null;
    offerEnd?: DateString | null;
    discountPercent?: number | null;
    bogoBuyQty?: number | null;
    bogoGetQty?: number | null;
    comboPrice?: number | null;
    comboItems?: string | null;
    comboWith?: {
      id: UUIDString;
      name: string;
      image?: string | null;
      category: string;
      price: number;
      stock?: number | null;
      stockTracked: boolean;
      bogoBuyQty?: number | null;
      bogoGetQty?: number | null;
    } & Product_Key;
    createdAt: TimestampString;
    updatedAt: TimestampString;
  } & Product_Key)[];
}
```
### Using `ListProducts`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listProducts } from '@dataconnect/generated';


// Call the `listProducts()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listProducts();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listProducts(dataConnect);

console.log(data.products);

// Or, you can use the `Promise` API.
listProducts().then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

### Using `ListProducts`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listProductsRef } from '@dataconnect/generated';


// Call the `listProductsRef()` function to get a reference to the query.
const ref = listProductsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listProductsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.products);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

## ListProductsStaff
You can execute the `ListProductsStaff` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listProductsStaff(options?: ExecuteQueryOptions): QueryPromise<ListProductsStaffData, undefined>;

interface ListProductsStaffRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListProductsStaffData, undefined>;
}
export const listProductsStaffRef: ListProductsStaffRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listProductsStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListProductsStaffData, undefined>;

interface ListProductsStaffRef {
  ...
  (dc: DataConnect): QueryRef<ListProductsStaffData, undefined>;
}
export const listProductsStaffRef: ListProductsStaffRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listProductsStaffRef:
```typescript
const name = listProductsStaffRef.operationName;
console.log(name);
```

### Variables
The `ListProductsStaff` query has no variables.
### Return Type
Recall that executing the `ListProductsStaff` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListProductsStaffData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListProductsStaffData {
  products: ({
    id: UUIDString;
    name: string;
    category: string;
    sport: string;
    price: number;
    oldPrice?: number | null;
    rating?: number | null;
    reviews?: number | null;
    badge?: string | null;
    description?: string | null;
    image?: string | null;
    images?: string[] | null;
    stock?: number | null;
    stockTracked: boolean;
    offerPrice?: number | null;
    offerLabel?: string | null;
    offerStart?: DateString | null;
    offerEnd?: DateString | null;
    discountPercent?: number | null;
    bogoBuyQty?: number | null;
    bogoGetQty?: number | null;
    comboPrice?: number | null;
    comboItems?: string | null;
    comboWith?: {
      id: UUIDString;
      name: string;
      image?: string | null;
      category: string;
      price: number;
      stock?: number | null;
      stockTracked: boolean;
      bogoBuyQty?: number | null;
      bogoGetQty?: number | null;
    } & Product_Key;
    productCost?: {
      id: UUIDString;
      costPrice: number;
    } & ProductCost_Key;
    createdAt: TimestampString;
    updatedAt: TimestampString;
  } & Product_Key)[];
}
```
### Using `ListProductsStaff`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listProductsStaff } from '@dataconnect/generated';


// Call the `listProductsStaff()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listProductsStaff();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listProductsStaff(dataConnect);

console.log(data.products);

// Or, you can use the `Promise` API.
listProductsStaff().then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

### Using `ListProductsStaff`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listProductsStaffRef } from '@dataconnect/generated';


// Call the `listProductsStaffRef()` function to get a reference to the query.
const ref = listProductsStaffRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listProductsStaffRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.products);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.products);
});
```

## GetProfileByFirebaseUid
You can execute the `GetProfileByFirebaseUid` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
getProfileByFirebaseUid(vars: GetProfileByFirebaseUidVariables, options?: ExecuteQueryOptions): QueryPromise<GetProfileByFirebaseUidData, GetProfileByFirebaseUidVariables>;

interface GetProfileByFirebaseUidRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetProfileByFirebaseUidVariables): QueryRef<GetProfileByFirebaseUidData, GetProfileByFirebaseUidVariables>;
}
export const getProfileByFirebaseUidRef: GetProfileByFirebaseUidRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
getProfileByFirebaseUid(dc: DataConnect, vars: GetProfileByFirebaseUidVariables, options?: ExecuteQueryOptions): QueryPromise<GetProfileByFirebaseUidData, GetProfileByFirebaseUidVariables>;

interface GetProfileByFirebaseUidRef {
  ...
  (dc: DataConnect, vars: GetProfileByFirebaseUidVariables): QueryRef<GetProfileByFirebaseUidData, GetProfileByFirebaseUidVariables>;
}
export const getProfileByFirebaseUidRef: GetProfileByFirebaseUidRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the getProfileByFirebaseUidRef:
```typescript
const name = getProfileByFirebaseUidRef.operationName;
console.log(name);
```

### Variables
The `GetProfileByFirebaseUid` query requires an argument of type `GetProfileByFirebaseUidVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface GetProfileByFirebaseUidVariables {
  firebaseUid: string;
}
```
### Return Type
Recall that executing the `GetProfileByFirebaseUid` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `GetProfileByFirebaseUidData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface GetProfileByFirebaseUidData {
  profiles: ({
    id: UUIDString;
    firebaseUid: string;
    email: string;
    displayName?: string | null;
    role?: string | null;
    createdAt: TimestampString;
  } & Profile_Key)[];
}
```
### Using `GetProfileByFirebaseUid`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, getProfileByFirebaseUid, GetProfileByFirebaseUidVariables } from '@dataconnect/generated';

// The `GetProfileByFirebaseUid` query requires an argument of type `GetProfileByFirebaseUidVariables`:
const getProfileByFirebaseUidVars: GetProfileByFirebaseUidVariables = {
  firebaseUid: ..., 
};

// Call the `getProfileByFirebaseUid()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await getProfileByFirebaseUid(getProfileByFirebaseUidVars);
// Variables can be defined inline as well.
const { data } = await getProfileByFirebaseUid({ firebaseUid: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await getProfileByFirebaseUid(dataConnect, getProfileByFirebaseUidVars);

console.log(data.profiles);

// Or, you can use the `Promise` API.
getProfileByFirebaseUid(getProfileByFirebaseUidVars).then((response) => {
  const data = response.data;
  console.log(data.profiles);
});
```

### Using `GetProfileByFirebaseUid`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, getProfileByFirebaseUidRef, GetProfileByFirebaseUidVariables } from '@dataconnect/generated';

// The `GetProfileByFirebaseUid` query requires an argument of type `GetProfileByFirebaseUidVariables`:
const getProfileByFirebaseUidVars: GetProfileByFirebaseUidVariables = {
  firebaseUid: ..., 
};

// Call the `getProfileByFirebaseUidRef()` function to get a reference to the query.
const ref = getProfileByFirebaseUidRef(getProfileByFirebaseUidVars);
// Variables can be defined inline as well.
const ref = getProfileByFirebaseUidRef({ firebaseUid: ..., });

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = getProfileByFirebaseUidRef(dataConnect, getProfileByFirebaseUidVars);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.profiles);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.profiles);
});
```

## ListProfilesStaff
You can execute the `ListProfilesStaff` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listProfilesStaff(options?: ExecuteQueryOptions): QueryPromise<ListProfilesStaffData, undefined>;

interface ListProfilesStaffRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListProfilesStaffData, undefined>;
}
export const listProfilesStaffRef: ListProfilesStaffRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listProfilesStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListProfilesStaffData, undefined>;

interface ListProfilesStaffRef {
  ...
  (dc: DataConnect): QueryRef<ListProfilesStaffData, undefined>;
}
export const listProfilesStaffRef: ListProfilesStaffRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listProfilesStaffRef:
```typescript
const name = listProfilesStaffRef.operationName;
console.log(name);
```

### Variables
The `ListProfilesStaff` query has no variables.
### Return Type
Recall that executing the `ListProfilesStaff` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListProfilesStaffData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListProfilesStaffData {
  profiles: ({
    id: UUIDString;
    firebaseUid: string;
    email: string;
    displayName?: string | null;
    role?: string | null;
    createdAt: TimestampString;
  } & Profile_Key)[];
}
```
### Using `ListProfilesStaff`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listProfilesStaff } from '@dataconnect/generated';


// Call the `listProfilesStaff()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listProfilesStaff();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listProfilesStaff(dataConnect);

console.log(data.profiles);

// Or, you can use the `Promise` API.
listProfilesStaff().then((response) => {
  const data = response.data;
  console.log(data.profiles);
});
```

### Using `ListProfilesStaff`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listProfilesStaffRef } from '@dataconnect/generated';


// Call the `listProfilesStaffRef()` function to get a reference to the query.
const ref = listProfilesStaffRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listProfilesStaffRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.profiles);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.profiles);
});
```

## ListOrdersStaff
You can execute the `ListOrdersStaff` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listOrdersStaff(options?: ExecuteQueryOptions): QueryPromise<ListOrdersStaffData, undefined>;

interface ListOrdersStaffRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListOrdersStaffData, undefined>;
}
export const listOrdersStaffRef: ListOrdersStaffRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listOrdersStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListOrdersStaffData, undefined>;

interface ListOrdersStaffRef {
  ...
  (dc: DataConnect): QueryRef<ListOrdersStaffData, undefined>;
}
export const listOrdersStaffRef: ListOrdersStaffRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listOrdersStaffRef:
```typescript
const name = listOrdersStaffRef.operationName;
console.log(name);
```

### Variables
The `ListOrdersStaff` query has no variables.
### Return Type
Recall that executing the `ListOrdersStaff` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListOrdersStaffData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListOrdersStaffData {
  orders: ({
    id: UUIDString;
    orderNumber: string;
    customer?: {
      id: UUIDString;
      firebaseUid: string;
      email: string;
    } & Profile_Key;
    email?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    address?: string | null;
    city?: string | null;
    zip?: string | null;
    paymentMethod?: string | null;
    subtotal: number;
    shipping: number;
    total: number;
    totalAmount: number;
    status: string;
    items: ({
      id: UUIDString;
      product: {
        id: UUIDString;
      } & Product_Key;
      name: string;
      quantity: number;
      price: number;
      size?: string | null;
      comboItems?: string | null;
      bogoBuyQty?: number | null;
      bogoGetQty?: number | null;
    } & OrderItem_Key)[];
    createdAt: TimestampString;
    updatedAt: TimestampString;
  } & Order_Key)[];
}
```
### Using `ListOrdersStaff`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listOrdersStaff } from '@dataconnect/generated';


// Call the `listOrdersStaff()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listOrdersStaff();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listOrdersStaff(dataConnect);

console.log(data.orders);

// Or, you can use the `Promise` API.
listOrdersStaff().then((response) => {
  const data = response.data;
  console.log(data.orders);
});
```

### Using `ListOrdersStaff`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listOrdersStaffRef } from '@dataconnect/generated';


// Call the `listOrdersStaffRef()` function to get a reference to the query.
const ref = listOrdersStaffRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listOrdersStaffRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.orders);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.orders);
});
```

## ListMyOrders
You can execute the `ListMyOrders` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listMyOrders(options?: ExecuteQueryOptions): QueryPromise<ListMyOrdersData, undefined>;

interface ListMyOrdersRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMyOrdersData, undefined>;
}
export const listMyOrdersRef: ListMyOrdersRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listMyOrders(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListMyOrdersData, undefined>;

interface ListMyOrdersRef {
  ...
  (dc: DataConnect): QueryRef<ListMyOrdersData, undefined>;
}
export const listMyOrdersRef: ListMyOrdersRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listMyOrdersRef:
```typescript
const name = listMyOrdersRef.operationName;
console.log(name);
```

### Variables
The `ListMyOrders` query has no variables.
### Return Type
Recall that executing the `ListMyOrders` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListMyOrdersData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListMyOrdersData {
  orders: ({
    id: UUIDString;
    orderNumber: string;
    email?: string | null;
    firstName?: string | null;
    lastName?: string | null;
    paymentMethod?: string | null;
    subtotal: number;
    shipping: number;
    total: number;
    status: string;
    items: ({
      id: UUIDString;
      product: {
        id: UUIDString;
      } & Product_Key;
      name: string;
      quantity: number;
      price: number;
      size?: string | null;
      comboItems?: string | null;
      bogoBuyQty?: number | null;
      bogoGetQty?: number | null;
    } & OrderItem_Key)[];
    createdAt: TimestampString;
  } & Order_Key)[];
}
```
### Using `ListMyOrders`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listMyOrders } from '@dataconnect/generated';


// Call the `listMyOrders()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listMyOrders();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listMyOrders(dataConnect);

console.log(data.orders);

// Or, you can use the `Promise` API.
listMyOrders().then((response) => {
  const data = response.data;
  console.log(data.orders);
});
```

### Using `ListMyOrders`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listMyOrdersRef } from '@dataconnect/generated';


// Call the `listMyOrdersRef()` function to get a reference to the query.
const ref = listMyOrdersRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listMyOrdersRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.orders);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.orders);
});
```

## ListRequestsStaff
You can execute the `ListRequestsStaff` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listRequestsStaff(options?: ExecuteQueryOptions): QueryPromise<ListRequestsStaffData, undefined>;

interface ListRequestsStaffRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListRequestsStaffData, undefined>;
}
export const listRequestsStaffRef: ListRequestsStaffRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listRequestsStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListRequestsStaffData, undefined>;

interface ListRequestsStaffRef {
  ...
  (dc: DataConnect): QueryRef<ListRequestsStaffData, undefined>;
}
export const listRequestsStaffRef: ListRequestsStaffRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listRequestsStaffRef:
```typescript
const name = listRequestsStaffRef.operationName;
console.log(name);
```

### Variables
The `ListRequestsStaff` query has no variables.
### Return Type
Recall that executing the `ListRequestsStaff` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListRequestsStaffData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListRequestsStaffData {
  requests: ({
    id: UUIDString;
    type: string;
    status: string;
    summary: string;
    product?: {
      id: UUIDString;
      name: string;
    } & Product_Key;
    payload?: string | null;
    beforePayload?: string | null;
    buyQty?: number | null;
    buyCost?: number | null;
    supplier?: string | null;
    buyDate?: DateString | null;
    summaryProductName?: string | null;
    requestedBy: {
      id: UUIDString;
      firebaseUid: string;
      email: string;
    } & Profile_Key;
    requestedByEmail: string;
    reviewedBy?: string | null;
    reviewedAt?: TimestampString | null;
    createdAt: TimestampString;
    updatedAt: TimestampString;
  } & Request_Key)[];
}
```
### Using `ListRequestsStaff`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listRequestsStaff } from '@dataconnect/generated';


// Call the `listRequestsStaff()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listRequestsStaff();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listRequestsStaff(dataConnect);

console.log(data.requests);

// Or, you can use the `Promise` API.
listRequestsStaff().then((response) => {
  const data = response.data;
  console.log(data.requests);
});
```

### Using `ListRequestsStaff`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listRequestsStaffRef } from '@dataconnect/generated';


// Call the `listRequestsStaffRef()` function to get a reference to the query.
const ref = listRequestsStaffRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listRequestsStaffRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.requests);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.requests);
});
```

## ListMyRequests
You can execute the `ListMyRequests` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listMyRequests(options?: ExecuteQueryOptions): QueryPromise<ListMyRequestsData, undefined>;

interface ListMyRequestsRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMyRequestsData, undefined>;
}
export const listMyRequestsRef: ListMyRequestsRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listMyRequests(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListMyRequestsData, undefined>;

interface ListMyRequestsRef {
  ...
  (dc: DataConnect): QueryRef<ListMyRequestsData, undefined>;
}
export const listMyRequestsRef: ListMyRequestsRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listMyRequestsRef:
```typescript
const name = listMyRequestsRef.operationName;
console.log(name);
```

### Variables
The `ListMyRequests` query has no variables.
### Return Type
Recall that executing the `ListMyRequests` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListMyRequestsData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListMyRequestsData {
  requests: ({
    id: UUIDString;
    type: string;
    status: string;
    summary: string;
    reviewedBy?: string | null;
    createdAt: TimestampString;
  } & Request_Key)[];
}
```
### Using `ListMyRequests`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listMyRequests } from '@dataconnect/generated';


// Call the `listMyRequests()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listMyRequests();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listMyRequests(dataConnect);

console.log(data.requests);

// Or, you can use the `Promise` API.
listMyRequests().then((response) => {
  const data = response.data;
  console.log(data.requests);
});
```

### Using `ListMyRequests`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listMyRequestsRef } from '@dataconnect/generated';


// Call the `listMyRequestsRef()` function to get a reference to the query.
const ref = listMyRequestsRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listMyRequestsRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.requests);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.requests);
});
```

## ListDailySalesStaff
You can execute the `ListDailySalesStaff` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listDailySalesStaff(options?: ExecuteQueryOptions): QueryPromise<ListDailySalesStaffData, undefined>;

interface ListDailySalesStaffRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListDailySalesStaffData, undefined>;
}
export const listDailySalesStaffRef: ListDailySalesStaffRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listDailySalesStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListDailySalesStaffData, undefined>;

interface ListDailySalesStaffRef {
  ...
  (dc: DataConnect): QueryRef<ListDailySalesStaffData, undefined>;
}
export const listDailySalesStaffRef: ListDailySalesStaffRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listDailySalesStaffRef:
```typescript
const name = listDailySalesStaffRef.operationName;
console.log(name);
```

### Variables
The `ListDailySalesStaff` query has no variables.
### Return Type
Recall that executing the `ListDailySalesStaff` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListDailySalesStaffData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListDailySalesStaffData {
  dailySales: ({
    id: UUIDString;
    date: DateString;
    totalSale: number;
    systemTotal: number;
    manualTotal: number;
    saleIds?: string[] | null;
    entries?: string | null;
    note?: string | null;
    submittedBy?: {
      id: UUIDString;
      firebaseUid: string;
      email: string;
    } & Profile_Key;
    submittedByEmail?: string | null;
    status: string;
    reviewedBy?: string | null;
    reviewedAt?: TimestampString | null;
    createdAt: TimestampString;
    updatedAt: TimestampString;
  } & DailySale_Key)[];
}
```
### Using `ListDailySalesStaff`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listDailySalesStaff } from '@dataconnect/generated';


// Call the `listDailySalesStaff()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listDailySalesStaff();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listDailySalesStaff(dataConnect);

console.log(data.dailySales);

// Or, you can use the `Promise` API.
listDailySalesStaff().then((response) => {
  const data = response.data;
  console.log(data.dailySales);
});
```

### Using `ListDailySalesStaff`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listDailySalesStaffRef } from '@dataconnect/generated';


// Call the `listDailySalesStaffRef()` function to get a reference to the query.
const ref = listDailySalesStaffRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listDailySalesStaffRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.dailySales);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.dailySales);
});
```

## ListSalesStaff
You can execute the `ListSalesStaff` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listSalesStaff(options?: ExecuteQueryOptions): QueryPromise<ListSalesStaffData, undefined>;

interface ListSalesStaffRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListSalesStaffData, undefined>;
}
export const listSalesStaffRef: ListSalesStaffRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listSalesStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListSalesStaffData, undefined>;

interface ListSalesStaffRef {
  ...
  (dc: DataConnect): QueryRef<ListSalesStaffData, undefined>;
}
export const listSalesStaffRef: ListSalesStaffRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listSalesStaffRef:
```typescript
const name = listSalesStaffRef.operationName;
console.log(name);
```

### Variables
The `ListSalesStaff` query has no variables.
### Return Type
Recall that executing the `ListSalesStaff` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListSalesStaffData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListSalesStaffData {
  sales: ({
    id: UUIDString;
    date: DateString;
    buyerName: string;
    phone: string;
    email?: string | null;
    total: number;
    note?: string | null;
    status: string;
    soldBy?: {
      id: UUIDString;
      firebaseUid: string;
      email: string;
    } & Profile_Key;
    soldByEmail?: string | null;
    reviewedBy?: string | null;
    items: ({
      id: UUIDString;
      product: {
        id: UUIDString;
      } & Product_Key;
      name: string;
      quantity: number;
      price: number;
    } & SaleItem_Key)[];
    createdAt: TimestampString;
    updatedAt: TimestampString;
  } & Sale_Key)[];
}
```
### Using `ListSalesStaff`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listSalesStaff } from '@dataconnect/generated';


// Call the `listSalesStaff()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listSalesStaff();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listSalesStaff(dataConnect);

console.log(data.sales);

// Or, you can use the `Promise` API.
listSalesStaff().then((response) => {
  const data = response.data;
  console.log(data.sales);
});
```

### Using `ListSalesStaff`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listSalesStaffRef } from '@dataconnect/generated';


// Call the `listSalesStaffRef()` function to get a reference to the query.
const ref = listSalesStaffRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listSalesStaffRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.sales);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.sales);
});
```

## ListCustomersStaff
You can execute the `ListCustomersStaff` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listCustomersStaff(options?: ExecuteQueryOptions): QueryPromise<ListCustomersStaffData, undefined>;

interface ListCustomersStaffRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListCustomersStaffData, undefined>;
}
export const listCustomersStaffRef: ListCustomersStaffRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listCustomersStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListCustomersStaffData, undefined>;

interface ListCustomersStaffRef {
  ...
  (dc: DataConnect): QueryRef<ListCustomersStaffData, undefined>;
}
export const listCustomersStaffRef: ListCustomersStaffRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listCustomersStaffRef:
```typescript
const name = listCustomersStaffRef.operationName;
console.log(name);
```

### Variables
The `ListCustomersStaff` query has no variables.
### Return Type
Recall that executing the `ListCustomersStaff` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListCustomersStaffData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListCustomersStaffData {
  customers: ({
    id: UUIDString;
    profile?: {
      id: UUIDString;
      firebaseUid: string;
    } & Profile_Key;
    name: string;
    phone: string;
    email?: string | null;
    totalSpent: number;
    purchaseCount: number;
    lastPurchaseAt?: TimestampString | null;
    createdAt: TimestampString;
    updatedAt: TimestampString;
  } & Customer_Key)[];
}
```
### Using `ListCustomersStaff`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listCustomersStaff } from '@dataconnect/generated';


// Call the `listCustomersStaff()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listCustomersStaff();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listCustomersStaff(dataConnect);

console.log(data.customers);

// Or, you can use the `Promise` API.
listCustomersStaff().then((response) => {
  const data = response.data;
  console.log(data.customers);
});
```

### Using `ListCustomersStaff`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listCustomersStaffRef } from '@dataconnect/generated';


// Call the `listCustomersStaffRef()` function to get a reference to the query.
const ref = listCustomersStaffRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listCustomersStaffRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.customers);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.customers);
});
```

## ListStockMovementsStaff
You can execute the `ListStockMovementsStaff` query using the following action shortcut function, or by calling `executeQuery()` after calling the following `QueryRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
listStockMovementsStaff(options?: ExecuteQueryOptions): QueryPromise<ListStockMovementsStaffData, undefined>;

interface ListStockMovementsStaffRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListStockMovementsStaffData, undefined>;
}
export const listStockMovementsStaffRef: ListStockMovementsStaffRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `QueryRef` function.
```typescript
listStockMovementsStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListStockMovementsStaffData, undefined>;

interface ListStockMovementsStaffRef {
  ...
  (dc: DataConnect): QueryRef<ListStockMovementsStaffData, undefined>;
}
export const listStockMovementsStaffRef: ListStockMovementsStaffRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the listStockMovementsStaffRef:
```typescript
const name = listStockMovementsStaffRef.operationName;
console.log(name);
```

### Variables
The `ListStockMovementsStaff` query has no variables.
### Return Type
Recall that executing the `ListStockMovementsStaff` query returns a `QueryPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ListStockMovementsStaffData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ListStockMovementsStaffData {
  stockMovements: ({
    id: UUIDString;
    type: string;
    product: {
      id: UUIDString;
    } & Product_Key;
    productName: string;
    quantity: number;
    rate: number;
    amount: number;
    supplier?: string | null;
    date?: DateString | null;
    orderNumber?: string | null;
    requestId?: string | null;
    createdAt: TimestampString;
  } & StockMovement_Key)[];
}
```
### Using `ListStockMovementsStaff`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, listStockMovementsStaff } from '@dataconnect/generated';


// Call the `listStockMovementsStaff()` function to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await listStockMovementsStaff();

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await listStockMovementsStaff(dataConnect);

console.log(data.stockMovements);

// Or, you can use the `Promise` API.
listStockMovementsStaff().then((response) => {
  const data = response.data;
  console.log(data.stockMovements);
});
```

### Using `ListStockMovementsStaff`'s `QueryRef` function

```typescript
import { getDataConnect, executeQuery } from 'firebase/data-connect';
import { connectorConfig, listStockMovementsStaffRef } from '@dataconnect/generated';


// Call the `listStockMovementsStaffRef()` function to get a reference to the query.
const ref = listStockMovementsStaffRef();

// You can also pass in a `DataConnect` instance to the `QueryRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = listStockMovementsStaffRef(dataConnect);

// Call `executeQuery()` on the reference to execute the query.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeQuery(ref);

console.log(data.stockMovements);

// Or, you can use the `Promise` API.
executeQuery(ref).then((response) => {
  const data = response.data;
  console.log(data.stockMovements);
});
```

# Mutations

There are two ways to execute a Data Connect Mutation using the generated Web SDK:
- Using a Mutation Reference function, which returns a `MutationRef`
  - The `MutationRef` can be used as an argument to `executeMutation()`, which will execute the Mutation and return a `MutationPromise`
- Using an action shortcut function, which returns a `MutationPromise`
  - Calling the action shortcut function will execute the Mutation and return a `MutationPromise`

The following is true for both the action shortcut function and the `MutationRef` function:
- The `MutationPromise` returned will resolve to the result of the Mutation once it has finished executing
- If the Mutation accepts arguments, both the action shortcut function and the `MutationRef` function accept a single argument: an object that contains all the required variables (and the optional variables) for the Mutation
- Both functions can be called with or without passing in a `DataConnect` instance as an argument. If no `DataConnect` argument is passed in, then the generated SDK will call `getDataConnect(connectorConfig)` behind the scenes for you.

Below are examples of how to use the `default` connector's generated functions to execute each mutation. You can also follow the examples from the [Data Connect documentation](https://firebase.google.com/docs/data-connect/web-sdk#using-mutations).

## CreateProfile
You can execute the `CreateProfile` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createProfile(vars: CreateProfileVariables): MutationPromise<CreateProfileData, CreateProfileVariables>;

interface CreateProfileRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateProfileVariables): MutationRef<CreateProfileData, CreateProfileVariables>;
}
export const createProfileRef: CreateProfileRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createProfile(dc: DataConnect, vars: CreateProfileVariables): MutationPromise<CreateProfileData, CreateProfileVariables>;

interface CreateProfileRef {
  ...
  (dc: DataConnect, vars: CreateProfileVariables): MutationRef<CreateProfileData, CreateProfileVariables>;
}
export const createProfileRef: CreateProfileRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createProfileRef:
```typescript
const name = createProfileRef.operationName;
console.log(name);
```

### Variables
The `CreateProfile` mutation requires an argument of type `CreateProfileVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateProfileVariables {
  id: UUIDString;
  firebaseUid: string;
  email: string;
  displayName?: string | null;
  role?: string | null;
}
```
### Return Type
Recall that executing the `CreateProfile` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateProfileData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateProfileData {
  profile_insert: Profile_Key;
}
```
### Using `CreateProfile`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createProfile, CreateProfileVariables } from '@dataconnect/generated';

// The `CreateProfile` mutation requires an argument of type `CreateProfileVariables`:
const createProfileVars: CreateProfileVariables = {
  id: ..., 
  firebaseUid: ..., 
  email: ..., 
  displayName: ..., // optional
  role: ..., // optional
};

// Call the `createProfile()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createProfile(createProfileVars);
// Variables can be defined inline as well.
const { data } = await createProfile({ id: ..., firebaseUid: ..., email: ..., displayName: ..., role: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createProfile(dataConnect, createProfileVars);

console.log(data.profile_insert);

// Or, you can use the `Promise` API.
createProfile(createProfileVars).then((response) => {
  const data = response.data;
  console.log(data.profile_insert);
});
```

### Using `CreateProfile`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createProfileRef, CreateProfileVariables } from '@dataconnect/generated';

// The `CreateProfile` mutation requires an argument of type `CreateProfileVariables`:
const createProfileVars: CreateProfileVariables = {
  id: ..., 
  firebaseUid: ..., 
  email: ..., 
  displayName: ..., // optional
  role: ..., // optional
};

// Call the `createProfileRef()` function to get a reference to the mutation.
const ref = createProfileRef(createProfileVars);
// Variables can be defined inline as well.
const ref = createProfileRef({ id: ..., firebaseUid: ..., email: ..., displayName: ..., role: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createProfileRef(dataConnect, createProfileVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.profile_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.profile_insert);
});
```

## UpdateProfileRole
You can execute the `UpdateProfileRole` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateProfileRole(vars: UpdateProfileRoleVariables): MutationPromise<UpdateProfileRoleData, UpdateProfileRoleVariables>;

interface UpdateProfileRoleRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateProfileRoleVariables): MutationRef<UpdateProfileRoleData, UpdateProfileRoleVariables>;
}
export const updateProfileRoleRef: UpdateProfileRoleRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateProfileRole(dc: DataConnect, vars: UpdateProfileRoleVariables): MutationPromise<UpdateProfileRoleData, UpdateProfileRoleVariables>;

interface UpdateProfileRoleRef {
  ...
  (dc: DataConnect, vars: UpdateProfileRoleVariables): MutationRef<UpdateProfileRoleData, UpdateProfileRoleVariables>;
}
export const updateProfileRoleRef: UpdateProfileRoleRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateProfileRoleRef:
```typescript
const name = updateProfileRoleRef.operationName;
console.log(name);
```

### Variables
The `UpdateProfileRole` mutation requires an argument of type `UpdateProfileRoleVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateProfileRoleVariables {
  id: UUIDString;
  role: string;
}
```
### Return Type
Recall that executing the `UpdateProfileRole` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateProfileRoleData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateProfileRoleData {
  profile_update?: Profile_Key | null;
}
```
### Using `UpdateProfileRole`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateProfileRole, UpdateProfileRoleVariables } from '@dataconnect/generated';

// The `UpdateProfileRole` mutation requires an argument of type `UpdateProfileRoleVariables`:
const updateProfileRoleVars: UpdateProfileRoleVariables = {
  id: ..., 
  role: ..., 
};

// Call the `updateProfileRole()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateProfileRole(updateProfileRoleVars);
// Variables can be defined inline as well.
const { data } = await updateProfileRole({ id: ..., role: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateProfileRole(dataConnect, updateProfileRoleVars);

console.log(data.profile_update);

// Or, you can use the `Promise` API.
updateProfileRole(updateProfileRoleVars).then((response) => {
  const data = response.data;
  console.log(data.profile_update);
});
```

### Using `UpdateProfileRole`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateProfileRoleRef, UpdateProfileRoleVariables } from '@dataconnect/generated';

// The `UpdateProfileRole` mutation requires an argument of type `UpdateProfileRoleVariables`:
const updateProfileRoleVars: UpdateProfileRoleVariables = {
  id: ..., 
  role: ..., 
};

// Call the `updateProfileRoleRef()` function to get a reference to the mutation.
const ref = updateProfileRoleRef(updateProfileRoleVars);
// Variables can be defined inline as well.
const ref = updateProfileRoleRef({ id: ..., role: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateProfileRoleRef(dataConnect, updateProfileRoleVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.profile_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.profile_update);
});
```

## CreateProduct
You can execute the `CreateProduct` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createProduct(vars: CreateProductVariables): MutationPromise<CreateProductData, CreateProductVariables>;

interface CreateProductRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateProductVariables): MutationRef<CreateProductData, CreateProductVariables>;
}
export const createProductRef: CreateProductRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createProduct(dc: DataConnect, vars: CreateProductVariables): MutationPromise<CreateProductData, CreateProductVariables>;

interface CreateProductRef {
  ...
  (dc: DataConnect, vars: CreateProductVariables): MutationRef<CreateProductData, CreateProductVariables>;
}
export const createProductRef: CreateProductRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createProductRef:
```typescript
const name = createProductRef.operationName;
console.log(name);
```

### Variables
The `CreateProduct` mutation requires an argument of type `CreateProductVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateProductVariables {
  id: UUIDString;
  name: string;
  category: string;
  sport: string;
  price: number;
  oldPrice?: number | null;
  rating?: number | null;
  reviews?: number | null;
  badge?: string | null;
  description?: string | null;
  image?: string | null;
  images?: string[] | null;
  stock?: number | null;
  stockTracked: boolean;
  offerPrice?: number | null;
  offerLabel?: string | null;
  offerStart?: DateString | null;
  offerEnd?: DateString | null;
  discountPercent?: number | null;
  bogoBuyQty?: number | null;
  bogoGetQty?: number | null;
  comboWithId?: UUIDString | null;
  comboPrice?: number | null;
  comboItems?: string | null;
}
```
### Return Type
Recall that executing the `CreateProduct` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateProductData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateProductData {
  product_insert: Product_Key;
}
```
### Using `CreateProduct`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createProduct, CreateProductVariables } from '@dataconnect/generated';

// The `CreateProduct` mutation requires an argument of type `CreateProductVariables`:
const createProductVars: CreateProductVariables = {
  id: ..., 
  name: ..., 
  category: ..., 
  sport: ..., 
  price: ..., 
  oldPrice: ..., // optional
  rating: ..., // optional
  reviews: ..., // optional
  badge: ..., // optional
  description: ..., // optional
  image: ..., // optional
  images: ..., // optional
  stock: ..., // optional
  stockTracked: ..., 
  offerPrice: ..., // optional
  offerLabel: ..., // optional
  offerStart: ..., // optional
  offerEnd: ..., // optional
  discountPercent: ..., // optional
  bogoBuyQty: ..., // optional
  bogoGetQty: ..., // optional
  comboWithId: ..., // optional
  comboPrice: ..., // optional
  comboItems: ..., // optional
};

// Call the `createProduct()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createProduct(createProductVars);
// Variables can be defined inline as well.
const { data } = await createProduct({ id: ..., name: ..., category: ..., sport: ..., price: ..., oldPrice: ..., rating: ..., reviews: ..., badge: ..., description: ..., image: ..., images: ..., stock: ..., stockTracked: ..., offerPrice: ..., offerLabel: ..., offerStart: ..., offerEnd: ..., discountPercent: ..., bogoBuyQty: ..., bogoGetQty: ..., comboWithId: ..., comboPrice: ..., comboItems: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createProduct(dataConnect, createProductVars);

console.log(data.product_insert);

// Or, you can use the `Promise` API.
createProduct(createProductVars).then((response) => {
  const data = response.data;
  console.log(data.product_insert);
});
```

### Using `CreateProduct`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createProductRef, CreateProductVariables } from '@dataconnect/generated';

// The `CreateProduct` mutation requires an argument of type `CreateProductVariables`:
const createProductVars: CreateProductVariables = {
  id: ..., 
  name: ..., 
  category: ..., 
  sport: ..., 
  price: ..., 
  oldPrice: ..., // optional
  rating: ..., // optional
  reviews: ..., // optional
  badge: ..., // optional
  description: ..., // optional
  image: ..., // optional
  images: ..., // optional
  stock: ..., // optional
  stockTracked: ..., 
  offerPrice: ..., // optional
  offerLabel: ..., // optional
  offerStart: ..., // optional
  offerEnd: ..., // optional
  discountPercent: ..., // optional
  bogoBuyQty: ..., // optional
  bogoGetQty: ..., // optional
  comboWithId: ..., // optional
  comboPrice: ..., // optional
  comboItems: ..., // optional
};

// Call the `createProductRef()` function to get a reference to the mutation.
const ref = createProductRef(createProductVars);
// Variables can be defined inline as well.
const ref = createProductRef({ id: ..., name: ..., category: ..., sport: ..., price: ..., oldPrice: ..., rating: ..., reviews: ..., badge: ..., description: ..., image: ..., images: ..., stock: ..., stockTracked: ..., offerPrice: ..., offerLabel: ..., offerStart: ..., offerEnd: ..., discountPercent: ..., bogoBuyQty: ..., bogoGetQty: ..., comboWithId: ..., comboPrice: ..., comboItems: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createProductRef(dataConnect, createProductVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.product_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.product_insert);
});
```

## UpdateProduct
You can execute the `UpdateProduct` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateProduct(vars: UpdateProductVariables): MutationPromise<UpdateProductData, UpdateProductVariables>;

interface UpdateProductRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateProductVariables): MutationRef<UpdateProductData, UpdateProductVariables>;
}
export const updateProductRef: UpdateProductRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateProduct(dc: DataConnect, vars: UpdateProductVariables): MutationPromise<UpdateProductData, UpdateProductVariables>;

interface UpdateProductRef {
  ...
  (dc: DataConnect, vars: UpdateProductVariables): MutationRef<UpdateProductData, UpdateProductVariables>;
}
export const updateProductRef: UpdateProductRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateProductRef:
```typescript
const name = updateProductRef.operationName;
console.log(name);
```

### Variables
The `UpdateProduct` mutation requires an argument of type `UpdateProductVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateProductVariables {
  id: UUIDString;
  name: string;
  category: string;
  sport: string;
  price: number;
  oldPrice?: number | null;
  rating?: number | null;
  reviews?: number | null;
  badge?: string | null;
  description?: string | null;
  image?: string | null;
  images?: string[] | null;
  stock?: number | null;
  stockTracked: boolean;
  offerPrice?: number | null;
  offerLabel?: string | null;
  offerStart?: DateString | null;
  offerEnd?: DateString | null;
  discountPercent?: number | null;
  bogoBuyQty?: number | null;
  bogoGetQty?: number | null;
  comboWithId?: UUIDString | null;
  comboPrice?: number | null;
  comboItems?: string | null;
}
```
### Return Type
Recall that executing the `UpdateProduct` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateProductData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateProductData {
  product_update?: Product_Key | null;
}
```
### Using `UpdateProduct`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateProduct, UpdateProductVariables } from '@dataconnect/generated';

// The `UpdateProduct` mutation requires an argument of type `UpdateProductVariables`:
const updateProductVars: UpdateProductVariables = {
  id: ..., 
  name: ..., 
  category: ..., 
  sport: ..., 
  price: ..., 
  oldPrice: ..., // optional
  rating: ..., // optional
  reviews: ..., // optional
  badge: ..., // optional
  description: ..., // optional
  image: ..., // optional
  images: ..., // optional
  stock: ..., // optional
  stockTracked: ..., 
  offerPrice: ..., // optional
  offerLabel: ..., // optional
  offerStart: ..., // optional
  offerEnd: ..., // optional
  discountPercent: ..., // optional
  bogoBuyQty: ..., // optional
  bogoGetQty: ..., // optional
  comboWithId: ..., // optional
  comboPrice: ..., // optional
  comboItems: ..., // optional
};

// Call the `updateProduct()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateProduct(updateProductVars);
// Variables can be defined inline as well.
const { data } = await updateProduct({ id: ..., name: ..., category: ..., sport: ..., price: ..., oldPrice: ..., rating: ..., reviews: ..., badge: ..., description: ..., image: ..., images: ..., stock: ..., stockTracked: ..., offerPrice: ..., offerLabel: ..., offerStart: ..., offerEnd: ..., discountPercent: ..., bogoBuyQty: ..., bogoGetQty: ..., comboWithId: ..., comboPrice: ..., comboItems: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateProduct(dataConnect, updateProductVars);

console.log(data.product_update);

// Or, you can use the `Promise` API.
updateProduct(updateProductVars).then((response) => {
  const data = response.data;
  console.log(data.product_update);
});
```

### Using `UpdateProduct`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateProductRef, UpdateProductVariables } from '@dataconnect/generated';

// The `UpdateProduct` mutation requires an argument of type `UpdateProductVariables`:
const updateProductVars: UpdateProductVariables = {
  id: ..., 
  name: ..., 
  category: ..., 
  sport: ..., 
  price: ..., 
  oldPrice: ..., // optional
  rating: ..., // optional
  reviews: ..., // optional
  badge: ..., // optional
  description: ..., // optional
  image: ..., // optional
  images: ..., // optional
  stock: ..., // optional
  stockTracked: ..., 
  offerPrice: ..., // optional
  offerLabel: ..., // optional
  offerStart: ..., // optional
  offerEnd: ..., // optional
  discountPercent: ..., // optional
  bogoBuyQty: ..., // optional
  bogoGetQty: ..., // optional
  comboWithId: ..., // optional
  comboPrice: ..., // optional
  comboItems: ..., // optional
};

// Call the `updateProductRef()` function to get a reference to the mutation.
const ref = updateProductRef(updateProductVars);
// Variables can be defined inline as well.
const ref = updateProductRef({ id: ..., name: ..., category: ..., sport: ..., price: ..., oldPrice: ..., rating: ..., reviews: ..., badge: ..., description: ..., image: ..., images: ..., stock: ..., stockTracked: ..., offerPrice: ..., offerLabel: ..., offerStart: ..., offerEnd: ..., discountPercent: ..., bogoBuyQty: ..., bogoGetQty: ..., comboWithId: ..., comboPrice: ..., comboItems: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateProductRef(dataConnect, updateProductVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.product_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.product_update);
});
```

## DeleteProduct
You can execute the `DeleteProduct` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteProduct(vars: DeleteProductVariables): MutationPromise<DeleteProductData, DeleteProductVariables>;

interface DeleteProductRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteProductVariables): MutationRef<DeleteProductData, DeleteProductVariables>;
}
export const deleteProductRef: DeleteProductRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteProduct(dc: DataConnect, vars: DeleteProductVariables): MutationPromise<DeleteProductData, DeleteProductVariables>;

interface DeleteProductRef {
  ...
  (dc: DataConnect, vars: DeleteProductVariables): MutationRef<DeleteProductData, DeleteProductVariables>;
}
export const deleteProductRef: DeleteProductRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteProductRef:
```typescript
const name = deleteProductRef.operationName;
console.log(name);
```

### Variables
The `DeleteProduct` mutation requires an argument of type `DeleteProductVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteProductVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteProduct` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteProductData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteProductData {
  product_delete?: Product_Key | null;
}
```
### Using `DeleteProduct`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteProduct, DeleteProductVariables } from '@dataconnect/generated';

// The `DeleteProduct` mutation requires an argument of type `DeleteProductVariables`:
const deleteProductVars: DeleteProductVariables = {
  id: ..., 
};

// Call the `deleteProduct()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteProduct(deleteProductVars);
// Variables can be defined inline as well.
const { data } = await deleteProduct({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteProduct(dataConnect, deleteProductVars);

console.log(data.product_delete);

// Or, you can use the `Promise` API.
deleteProduct(deleteProductVars).then((response) => {
  const data = response.data;
  console.log(data.product_delete);
});
```

### Using `DeleteProduct`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteProductRef, DeleteProductVariables } from '@dataconnect/generated';

// The `DeleteProduct` mutation requires an argument of type `DeleteProductVariables`:
const deleteProductVars: DeleteProductVariables = {
  id: ..., 
};

// Call the `deleteProductRef()` function to get a reference to the mutation.
const ref = deleteProductRef(deleteProductVars);
// Variables can be defined inline as well.
const ref = deleteProductRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteProductRef(dataConnect, deleteProductVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.product_delete);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.product_delete);
});
```

## CreateProductCost
You can execute the `CreateProductCost` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createProductCost(vars: CreateProductCostVariables): MutationPromise<CreateProductCostData, CreateProductCostVariables>;

interface CreateProductCostRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateProductCostVariables): MutationRef<CreateProductCostData, CreateProductCostVariables>;
}
export const createProductCostRef: CreateProductCostRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createProductCost(dc: DataConnect, vars: CreateProductCostVariables): MutationPromise<CreateProductCostData, CreateProductCostVariables>;

interface CreateProductCostRef {
  ...
  (dc: DataConnect, vars: CreateProductCostVariables): MutationRef<CreateProductCostData, CreateProductCostVariables>;
}
export const createProductCostRef: CreateProductCostRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createProductCostRef:
```typescript
const name = createProductCostRef.operationName;
console.log(name);
```

### Variables
The `CreateProductCost` mutation requires an argument of type `CreateProductCostVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateProductCostVariables {
  id: UUIDString;
  costPrice: number;
  productId: UUIDString;
}
```
### Return Type
Recall that executing the `CreateProductCost` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateProductCostData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateProductCostData {
  productCost_insert: ProductCost_Key;
}
```
### Using `CreateProductCost`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createProductCost, CreateProductCostVariables } from '@dataconnect/generated';

// The `CreateProductCost` mutation requires an argument of type `CreateProductCostVariables`:
const createProductCostVars: CreateProductCostVariables = {
  id: ..., 
  costPrice: ..., 
  productId: ..., 
};

// Call the `createProductCost()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createProductCost(createProductCostVars);
// Variables can be defined inline as well.
const { data } = await createProductCost({ id: ..., costPrice: ..., productId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createProductCost(dataConnect, createProductCostVars);

console.log(data.productCost_insert);

// Or, you can use the `Promise` API.
createProductCost(createProductCostVars).then((response) => {
  const data = response.data;
  console.log(data.productCost_insert);
});
```

### Using `CreateProductCost`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createProductCostRef, CreateProductCostVariables } from '@dataconnect/generated';

// The `CreateProductCost` mutation requires an argument of type `CreateProductCostVariables`:
const createProductCostVars: CreateProductCostVariables = {
  id: ..., 
  costPrice: ..., 
  productId: ..., 
};

// Call the `createProductCostRef()` function to get a reference to the mutation.
const ref = createProductCostRef(createProductCostVars);
// Variables can be defined inline as well.
const ref = createProductCostRef({ id: ..., costPrice: ..., productId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createProductCostRef(dataConnect, createProductCostVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.productCost_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.productCost_insert);
});
```

## UpdateProductCost
You can execute the `UpdateProductCost` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateProductCost(vars: UpdateProductCostVariables): MutationPromise<UpdateProductCostData, UpdateProductCostVariables>;

interface UpdateProductCostRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateProductCostVariables): MutationRef<UpdateProductCostData, UpdateProductCostVariables>;
}
export const updateProductCostRef: UpdateProductCostRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateProductCost(dc: DataConnect, vars: UpdateProductCostVariables): MutationPromise<UpdateProductCostData, UpdateProductCostVariables>;

interface UpdateProductCostRef {
  ...
  (dc: DataConnect, vars: UpdateProductCostVariables): MutationRef<UpdateProductCostData, UpdateProductCostVariables>;
}
export const updateProductCostRef: UpdateProductCostRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateProductCostRef:
```typescript
const name = updateProductCostRef.operationName;
console.log(name);
```

### Variables
The `UpdateProductCost` mutation requires an argument of type `UpdateProductCostVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateProductCostVariables {
  id: UUIDString;
  costPrice: number;
}
```
### Return Type
Recall that executing the `UpdateProductCost` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateProductCostData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateProductCostData {
  productCost_update?: ProductCost_Key | null;
}
```
### Using `UpdateProductCost`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateProductCost, UpdateProductCostVariables } from '@dataconnect/generated';

// The `UpdateProductCost` mutation requires an argument of type `UpdateProductCostVariables`:
const updateProductCostVars: UpdateProductCostVariables = {
  id: ..., 
  costPrice: ..., 
};

// Call the `updateProductCost()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateProductCost(updateProductCostVars);
// Variables can be defined inline as well.
const { data } = await updateProductCost({ id: ..., costPrice: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateProductCost(dataConnect, updateProductCostVars);

console.log(data.productCost_update);

// Or, you can use the `Promise` API.
updateProductCost(updateProductCostVars).then((response) => {
  const data = response.data;
  console.log(data.productCost_update);
});
```

### Using `UpdateProductCost`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateProductCostRef, UpdateProductCostVariables } from '@dataconnect/generated';

// The `UpdateProductCost` mutation requires an argument of type `UpdateProductCostVariables`:
const updateProductCostVars: UpdateProductCostVariables = {
  id: ..., 
  costPrice: ..., 
};

// Call the `updateProductCostRef()` function to get a reference to the mutation.
const ref = updateProductCostRef(updateProductCostVars);
// Variables can be defined inline as well.
const ref = updateProductCostRef({ id: ..., costPrice: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateProductCostRef(dataConnect, updateProductCostVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.productCost_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.productCost_update);
});
```

## DeleteProductCost
You can execute the `DeleteProductCost` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteProductCost(vars: DeleteProductCostVariables): MutationPromise<DeleteProductCostData, DeleteProductCostVariables>;

interface DeleteProductCostRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteProductCostVariables): MutationRef<DeleteProductCostData, DeleteProductCostVariables>;
}
export const deleteProductCostRef: DeleteProductCostRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteProductCost(dc: DataConnect, vars: DeleteProductCostVariables): MutationPromise<DeleteProductCostData, DeleteProductCostVariables>;

interface DeleteProductCostRef {
  ...
  (dc: DataConnect, vars: DeleteProductCostVariables): MutationRef<DeleteProductCostData, DeleteProductCostVariables>;
}
export const deleteProductCostRef: DeleteProductCostRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteProductCostRef:
```typescript
const name = deleteProductCostRef.operationName;
console.log(name);
```

### Variables
The `DeleteProductCost` mutation requires an argument of type `DeleteProductCostVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteProductCostVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteProductCost` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteProductCostData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteProductCostData {
  productCost_delete?: ProductCost_Key | null;
}
```
### Using `DeleteProductCost`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteProductCost, DeleteProductCostVariables } from '@dataconnect/generated';

// The `DeleteProductCost` mutation requires an argument of type `DeleteProductCostVariables`:
const deleteProductCostVars: DeleteProductCostVariables = {
  id: ..., 
};

// Call the `deleteProductCost()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteProductCost(deleteProductCostVars);
// Variables can be defined inline as well.
const { data } = await deleteProductCost({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteProductCost(dataConnect, deleteProductCostVars);

console.log(data.productCost_delete);

// Or, you can use the `Promise` API.
deleteProductCost(deleteProductCostVars).then((response) => {
  const data = response.data;
  console.log(data.productCost_delete);
});
```

### Using `DeleteProductCost`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteProductCostRef, DeleteProductCostVariables } from '@dataconnect/generated';

// The `DeleteProductCost` mutation requires an argument of type `DeleteProductCostVariables`:
const deleteProductCostVars: DeleteProductCostVariables = {
  id: ..., 
};

// Call the `deleteProductCostRef()` function to get a reference to the mutation.
const ref = deleteProductCostRef(deleteProductCostVars);
// Variables can be defined inline as well.
const ref = deleteProductCostRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteProductCostRef(dataConnect, deleteProductCostVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.productCost_delete);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.productCost_delete);
});
```

## CreateOrder
You can execute the `CreateOrder` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createOrder(vars: CreateOrderVariables): MutationPromise<CreateOrderData, CreateOrderVariables>;

interface CreateOrderRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateOrderVariables): MutationRef<CreateOrderData, CreateOrderVariables>;
}
export const createOrderRef: CreateOrderRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createOrder(dc: DataConnect, vars: CreateOrderVariables): MutationPromise<CreateOrderData, CreateOrderVariables>;

interface CreateOrderRef {
  ...
  (dc: DataConnect, vars: CreateOrderVariables): MutationRef<CreateOrderData, CreateOrderVariables>;
}
export const createOrderRef: CreateOrderRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createOrderRef:
```typescript
const name = createOrderRef.operationName;
console.log(name);
```

### Variables
The `CreateOrder` mutation requires an argument of type `CreateOrderVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateOrderVariables {
  id: UUIDString;
  orderNumber: string;
  customerId?: UUIDString | null;
  email?: string | null;
  phone?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  address?: string | null;
  city?: string | null;
  zip?: string | null;
  paymentMethod?: string | null;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
}
```
### Return Type
Recall that executing the `CreateOrder` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateOrderData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateOrderData {
  order_insert: Order_Key;
}
```
### Using `CreateOrder`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createOrder, CreateOrderVariables } from '@dataconnect/generated';

// The `CreateOrder` mutation requires an argument of type `CreateOrderVariables`:
const createOrderVars: CreateOrderVariables = {
  id: ..., 
  orderNumber: ..., 
  customerId: ..., // optional
  email: ..., // optional
  phone: ..., // optional
  firstName: ..., // optional
  lastName: ..., // optional
  address: ..., // optional
  city: ..., // optional
  zip: ..., // optional
  paymentMethod: ..., // optional
  subtotal: ..., 
  shipping: ..., 
  total: ..., 
  status: ..., 
};

// Call the `createOrder()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createOrder(createOrderVars);
// Variables can be defined inline as well.
const { data } = await createOrder({ id: ..., orderNumber: ..., customerId: ..., email: ..., phone: ..., firstName: ..., lastName: ..., address: ..., city: ..., zip: ..., paymentMethod: ..., subtotal: ..., shipping: ..., total: ..., status: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createOrder(dataConnect, createOrderVars);

console.log(data.order_insert);

// Or, you can use the `Promise` API.
createOrder(createOrderVars).then((response) => {
  const data = response.data;
  console.log(data.order_insert);
});
```

### Using `CreateOrder`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createOrderRef, CreateOrderVariables } from '@dataconnect/generated';

// The `CreateOrder` mutation requires an argument of type `CreateOrderVariables`:
const createOrderVars: CreateOrderVariables = {
  id: ..., 
  orderNumber: ..., 
  customerId: ..., // optional
  email: ..., // optional
  phone: ..., // optional
  firstName: ..., // optional
  lastName: ..., // optional
  address: ..., // optional
  city: ..., // optional
  zip: ..., // optional
  paymentMethod: ..., // optional
  subtotal: ..., 
  shipping: ..., 
  total: ..., 
  status: ..., 
};

// Call the `createOrderRef()` function to get a reference to the mutation.
const ref = createOrderRef(createOrderVars);
// Variables can be defined inline as well.
const ref = createOrderRef({ id: ..., orderNumber: ..., customerId: ..., email: ..., phone: ..., firstName: ..., lastName: ..., address: ..., city: ..., zip: ..., paymentMethod: ..., subtotal: ..., shipping: ..., total: ..., status: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createOrderRef(dataConnect, createOrderVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.order_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.order_insert);
});
```

## CreateOrderItem
You can execute the `CreateOrderItem` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createOrderItem(vars: CreateOrderItemVariables): MutationPromise<CreateOrderItemData, CreateOrderItemVariables>;

interface CreateOrderItemRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateOrderItemVariables): MutationRef<CreateOrderItemData, CreateOrderItemVariables>;
}
export const createOrderItemRef: CreateOrderItemRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createOrderItem(dc: DataConnect, vars: CreateOrderItemVariables): MutationPromise<CreateOrderItemData, CreateOrderItemVariables>;

interface CreateOrderItemRef {
  ...
  (dc: DataConnect, vars: CreateOrderItemVariables): MutationRef<CreateOrderItemData, CreateOrderItemVariables>;
}
export const createOrderItemRef: CreateOrderItemRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createOrderItemRef:
```typescript
const name = createOrderItemRef.operationName;
console.log(name);
```

### Variables
The `CreateOrderItem` mutation requires an argument of type `CreateOrderItemVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateOrderItemVariables {
  id: UUIDString;
  orderId: UUIDString;
  productId: UUIDString;
  name: string;
  quantity: number;
  price: number;
  size?: string | null;
  comboItems?: string | null;
  bogoBuyQty?: number | null;
  bogoGetQty?: number | null;
}
```
### Return Type
Recall that executing the `CreateOrderItem` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateOrderItemData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateOrderItemData {
  orderItem_insert: OrderItem_Key;
}
```
### Using `CreateOrderItem`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createOrderItem, CreateOrderItemVariables } from '@dataconnect/generated';

// The `CreateOrderItem` mutation requires an argument of type `CreateOrderItemVariables`:
const createOrderItemVars: CreateOrderItemVariables = {
  id: ..., 
  orderId: ..., 
  productId: ..., 
  name: ..., 
  quantity: ..., 
  price: ..., 
  size: ..., // optional
  comboItems: ..., // optional
  bogoBuyQty: ..., // optional
  bogoGetQty: ..., // optional
};

// Call the `createOrderItem()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createOrderItem(createOrderItemVars);
// Variables can be defined inline as well.
const { data } = await createOrderItem({ id: ..., orderId: ..., productId: ..., name: ..., quantity: ..., price: ..., size: ..., comboItems: ..., bogoBuyQty: ..., bogoGetQty: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createOrderItem(dataConnect, createOrderItemVars);

console.log(data.orderItem_insert);

// Or, you can use the `Promise` API.
createOrderItem(createOrderItemVars).then((response) => {
  const data = response.data;
  console.log(data.orderItem_insert);
});
```

### Using `CreateOrderItem`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createOrderItemRef, CreateOrderItemVariables } from '@dataconnect/generated';

// The `CreateOrderItem` mutation requires an argument of type `CreateOrderItemVariables`:
const createOrderItemVars: CreateOrderItemVariables = {
  id: ..., 
  orderId: ..., 
  productId: ..., 
  name: ..., 
  quantity: ..., 
  price: ..., 
  size: ..., // optional
  comboItems: ..., // optional
  bogoBuyQty: ..., // optional
  bogoGetQty: ..., // optional
};

// Call the `createOrderItemRef()` function to get a reference to the mutation.
const ref = createOrderItemRef(createOrderItemVars);
// Variables can be defined inline as well.
const ref = createOrderItemRef({ id: ..., orderId: ..., productId: ..., name: ..., quantity: ..., price: ..., size: ..., comboItems: ..., bogoBuyQty: ..., bogoGetQty: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createOrderItemRef(dataConnect, createOrderItemVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.orderItem_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.orderItem_insert);
});
```

## DecrementStock
You can execute the `DecrementStock` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
decrementStock(vars: DecrementStockVariables): MutationPromise<DecrementStockData, DecrementStockVariables>;

interface DecrementStockRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DecrementStockVariables): MutationRef<DecrementStockData, DecrementStockVariables>;
}
export const decrementStockRef: DecrementStockRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
decrementStock(dc: DataConnect, vars: DecrementStockVariables): MutationPromise<DecrementStockData, DecrementStockVariables>;

interface DecrementStockRef {
  ...
  (dc: DataConnect, vars: DecrementStockVariables): MutationRef<DecrementStockData, DecrementStockVariables>;
}
export const decrementStockRef: DecrementStockRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the decrementStockRef:
```typescript
const name = decrementStockRef.operationName;
console.log(name);
```

### Variables
The `DecrementStock` mutation requires an argument of type `DecrementStockVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DecrementStockVariables {
  id: UUIDString;
  stock: number;
}
```
### Return Type
Recall that executing the `DecrementStock` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DecrementStockData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DecrementStockData {
  product_update?: Product_Key | null;
}
```
### Using `DecrementStock`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, decrementStock, DecrementStockVariables } from '@dataconnect/generated';

// The `DecrementStock` mutation requires an argument of type `DecrementStockVariables`:
const decrementStockVars: DecrementStockVariables = {
  id: ..., 
  stock: ..., 
};

// Call the `decrementStock()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await decrementStock(decrementStockVars);
// Variables can be defined inline as well.
const { data } = await decrementStock({ id: ..., stock: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await decrementStock(dataConnect, decrementStockVars);

console.log(data.product_update);

// Or, you can use the `Promise` API.
decrementStock(decrementStockVars).then((response) => {
  const data = response.data;
  console.log(data.product_update);
});
```

### Using `DecrementStock`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, decrementStockRef, DecrementStockVariables } from '@dataconnect/generated';

// The `DecrementStock` mutation requires an argument of type `DecrementStockVariables`:
const decrementStockVars: DecrementStockVariables = {
  id: ..., 
  stock: ..., 
};

// Call the `decrementStockRef()` function to get a reference to the mutation.
const ref = decrementStockRef(decrementStockVars);
// Variables can be defined inline as well.
const ref = decrementStockRef({ id: ..., stock: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = decrementStockRef(dataConnect, decrementStockVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.product_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.product_update);
});
```

## DeleteOrder
You can execute the `DeleteOrder` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteOrder(vars: DeleteOrderVariables): MutationPromise<DeleteOrderData, DeleteOrderVariables>;

interface DeleteOrderRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteOrderVariables): MutationRef<DeleteOrderData, DeleteOrderVariables>;
}
export const deleteOrderRef: DeleteOrderRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteOrder(dc: DataConnect, vars: DeleteOrderVariables): MutationPromise<DeleteOrderData, DeleteOrderVariables>;

interface DeleteOrderRef {
  ...
  (dc: DataConnect, vars: DeleteOrderVariables): MutationRef<DeleteOrderData, DeleteOrderVariables>;
}
export const deleteOrderRef: DeleteOrderRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteOrderRef:
```typescript
const name = deleteOrderRef.operationName;
console.log(name);
```

### Variables
The `DeleteOrder` mutation requires an argument of type `DeleteOrderVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteOrderVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteOrder` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteOrderData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteOrderData {
  order_delete?: Order_Key | null;
}
```
### Using `DeleteOrder`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteOrder, DeleteOrderVariables } from '@dataconnect/generated';

// The `DeleteOrder` mutation requires an argument of type `DeleteOrderVariables`:
const deleteOrderVars: DeleteOrderVariables = {
  id: ..., 
};

// Call the `deleteOrder()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteOrder(deleteOrderVars);
// Variables can be defined inline as well.
const { data } = await deleteOrder({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteOrder(dataConnect, deleteOrderVars);

console.log(data.order_delete);

// Or, you can use the `Promise` API.
deleteOrder(deleteOrderVars).then((response) => {
  const data = response.data;
  console.log(data.order_delete);
});
```

### Using `DeleteOrder`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteOrderRef, DeleteOrderVariables } from '@dataconnect/generated';

// The `DeleteOrder` mutation requires an argument of type `DeleteOrderVariables`:
const deleteOrderVars: DeleteOrderVariables = {
  id: ..., 
};

// Call the `deleteOrderRef()` function to get a reference to the mutation.
const ref = deleteOrderRef(deleteOrderVars);
// Variables can be defined inline as well.
const ref = deleteOrderRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteOrderRef(dataConnect, deleteOrderVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.order_delete);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.order_delete);
});
```

## DeleteOrderItem
You can execute the `DeleteOrderItem` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteOrderItem(vars: DeleteOrderItemVariables): MutationPromise<DeleteOrderItemData, DeleteOrderItemVariables>;

interface DeleteOrderItemRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteOrderItemVariables): MutationRef<DeleteOrderItemData, DeleteOrderItemVariables>;
}
export const deleteOrderItemRef: DeleteOrderItemRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteOrderItem(dc: DataConnect, vars: DeleteOrderItemVariables): MutationPromise<DeleteOrderItemData, DeleteOrderItemVariables>;

interface DeleteOrderItemRef {
  ...
  (dc: DataConnect, vars: DeleteOrderItemVariables): MutationRef<DeleteOrderItemData, DeleteOrderItemVariables>;
}
export const deleteOrderItemRef: DeleteOrderItemRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteOrderItemRef:
```typescript
const name = deleteOrderItemRef.operationName;
console.log(name);
```

### Variables
The `DeleteOrderItem` mutation requires an argument of type `DeleteOrderItemVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteOrderItemVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteOrderItem` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteOrderItemData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteOrderItemData {
  orderItem_delete?: OrderItem_Key | null;
}
```
### Using `DeleteOrderItem`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteOrderItem, DeleteOrderItemVariables } from '@dataconnect/generated';

// The `DeleteOrderItem` mutation requires an argument of type `DeleteOrderItemVariables`:
const deleteOrderItemVars: DeleteOrderItemVariables = {
  id: ..., 
};

// Call the `deleteOrderItem()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteOrderItem(deleteOrderItemVars);
// Variables can be defined inline as well.
const { data } = await deleteOrderItem({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteOrderItem(dataConnect, deleteOrderItemVars);

console.log(data.orderItem_delete);

// Or, you can use the `Promise` API.
deleteOrderItem(deleteOrderItemVars).then((response) => {
  const data = response.data;
  console.log(data.orderItem_delete);
});
```

### Using `DeleteOrderItem`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteOrderItemRef, DeleteOrderItemVariables } from '@dataconnect/generated';

// The `DeleteOrderItem` mutation requires an argument of type `DeleteOrderItemVariables`:
const deleteOrderItemVars: DeleteOrderItemVariables = {
  id: ..., 
};

// Call the `deleteOrderItemRef()` function to get a reference to the mutation.
const ref = deleteOrderItemRef(deleteOrderItemVars);
// Variables can be defined inline as well.
const ref = deleteOrderItemRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteOrderItemRef(dataConnect, deleteOrderItemVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.orderItem_delete);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.orderItem_delete);
});
```

## UpdateOrderStatus
You can execute the `UpdateOrderStatus` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateOrderStatus(vars: UpdateOrderStatusVariables): MutationPromise<UpdateOrderStatusData, UpdateOrderStatusVariables>;

interface UpdateOrderStatusRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateOrderStatusVariables): MutationRef<UpdateOrderStatusData, UpdateOrderStatusVariables>;
}
export const updateOrderStatusRef: UpdateOrderStatusRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateOrderStatus(dc: DataConnect, vars: UpdateOrderStatusVariables): MutationPromise<UpdateOrderStatusData, UpdateOrderStatusVariables>;

interface UpdateOrderStatusRef {
  ...
  (dc: DataConnect, vars: UpdateOrderStatusVariables): MutationRef<UpdateOrderStatusData, UpdateOrderStatusVariables>;
}
export const updateOrderStatusRef: UpdateOrderStatusRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateOrderStatusRef:
```typescript
const name = updateOrderStatusRef.operationName;
console.log(name);
```

### Variables
The `UpdateOrderStatus` mutation requires an argument of type `UpdateOrderStatusVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateOrderStatusVariables {
  id: UUIDString;
  status: string;
}
```
### Return Type
Recall that executing the `UpdateOrderStatus` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateOrderStatusData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateOrderStatusData {
  order_update?: Order_Key | null;
}
```
### Using `UpdateOrderStatus`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateOrderStatus, UpdateOrderStatusVariables } from '@dataconnect/generated';

// The `UpdateOrderStatus` mutation requires an argument of type `UpdateOrderStatusVariables`:
const updateOrderStatusVars: UpdateOrderStatusVariables = {
  id: ..., 
  status: ..., 
};

// Call the `updateOrderStatus()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateOrderStatus(updateOrderStatusVars);
// Variables can be defined inline as well.
const { data } = await updateOrderStatus({ id: ..., status: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateOrderStatus(dataConnect, updateOrderStatusVars);

console.log(data.order_update);

// Or, you can use the `Promise` API.
updateOrderStatus(updateOrderStatusVars).then((response) => {
  const data = response.data;
  console.log(data.order_update);
});
```

### Using `UpdateOrderStatus`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateOrderStatusRef, UpdateOrderStatusVariables } from '@dataconnect/generated';

// The `UpdateOrderStatus` mutation requires an argument of type `UpdateOrderStatusVariables`:
const updateOrderStatusVars: UpdateOrderStatusVariables = {
  id: ..., 
  status: ..., 
};

// Call the `updateOrderStatusRef()` function to get a reference to the mutation.
const ref = updateOrderStatusRef(updateOrderStatusVars);
// Variables can be defined inline as well.
const ref = updateOrderStatusRef({ id: ..., status: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateOrderStatusRef(dataConnect, updateOrderStatusVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.order_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.order_update);
});
```

## CreateRequest
You can execute the `CreateRequest` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createRequest(vars: CreateRequestVariables): MutationPromise<CreateRequestData, CreateRequestVariables>;

interface CreateRequestRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateRequestVariables): MutationRef<CreateRequestData, CreateRequestVariables>;
}
export const createRequestRef: CreateRequestRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createRequest(dc: DataConnect, vars: CreateRequestVariables): MutationPromise<CreateRequestData, CreateRequestVariables>;

interface CreateRequestRef {
  ...
  (dc: DataConnect, vars: CreateRequestVariables): MutationRef<CreateRequestData, CreateRequestVariables>;
}
export const createRequestRef: CreateRequestRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createRequestRef:
```typescript
const name = createRequestRef.operationName;
console.log(name);
```

### Variables
The `CreateRequest` mutation requires an argument of type `CreateRequestVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateRequestVariables {
  id: UUIDString;
  type: string;
  status: string;
  summary: string;
  productId?: UUIDString | null;
  payload?: string | null;
  beforePayload?: string | null;
  buyQty?: number | null;
  buyCost?: number | null;
  supplier?: string | null;
  buyDate?: DateString | null;
  summaryProductName?: string | null;
  requestedById: UUIDString;
  requestedByEmail: string;
}
```
### Return Type
Recall that executing the `CreateRequest` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateRequestData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateRequestData {
  request_insert: Request_Key;
}
```
### Using `CreateRequest`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createRequest, CreateRequestVariables } from '@dataconnect/generated';

// The `CreateRequest` mutation requires an argument of type `CreateRequestVariables`:
const createRequestVars: CreateRequestVariables = {
  id: ..., 
  type: ..., 
  status: ..., 
  summary: ..., 
  productId: ..., // optional
  payload: ..., // optional
  beforePayload: ..., // optional
  buyQty: ..., // optional
  buyCost: ..., // optional
  supplier: ..., // optional
  buyDate: ..., // optional
  summaryProductName: ..., // optional
  requestedById: ..., 
  requestedByEmail: ..., 
};

// Call the `createRequest()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createRequest(createRequestVars);
// Variables can be defined inline as well.
const { data } = await createRequest({ id: ..., type: ..., status: ..., summary: ..., productId: ..., payload: ..., beforePayload: ..., buyQty: ..., buyCost: ..., supplier: ..., buyDate: ..., summaryProductName: ..., requestedById: ..., requestedByEmail: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createRequest(dataConnect, createRequestVars);

console.log(data.request_insert);

// Or, you can use the `Promise` API.
createRequest(createRequestVars).then((response) => {
  const data = response.data;
  console.log(data.request_insert);
});
```

### Using `CreateRequest`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createRequestRef, CreateRequestVariables } from '@dataconnect/generated';

// The `CreateRequest` mutation requires an argument of type `CreateRequestVariables`:
const createRequestVars: CreateRequestVariables = {
  id: ..., 
  type: ..., 
  status: ..., 
  summary: ..., 
  productId: ..., // optional
  payload: ..., // optional
  beforePayload: ..., // optional
  buyQty: ..., // optional
  buyCost: ..., // optional
  supplier: ..., // optional
  buyDate: ..., // optional
  summaryProductName: ..., // optional
  requestedById: ..., 
  requestedByEmail: ..., 
};

// Call the `createRequestRef()` function to get a reference to the mutation.
const ref = createRequestRef(createRequestVars);
// Variables can be defined inline as well.
const ref = createRequestRef({ id: ..., type: ..., status: ..., summary: ..., productId: ..., payload: ..., beforePayload: ..., buyQty: ..., buyCost: ..., supplier: ..., buyDate: ..., summaryProductName: ..., requestedById: ..., requestedByEmail: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createRequestRef(dataConnect, createRequestVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.request_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.request_insert);
});
```

## UpdateRequestStatus
You can execute the `UpdateRequestStatus` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateRequestStatus(vars: UpdateRequestStatusVariables): MutationPromise<UpdateRequestStatusData, UpdateRequestStatusVariables>;

interface UpdateRequestStatusRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateRequestStatusVariables): MutationRef<UpdateRequestStatusData, UpdateRequestStatusVariables>;
}
export const updateRequestStatusRef: UpdateRequestStatusRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateRequestStatus(dc: DataConnect, vars: UpdateRequestStatusVariables): MutationPromise<UpdateRequestStatusData, UpdateRequestStatusVariables>;

interface UpdateRequestStatusRef {
  ...
  (dc: DataConnect, vars: UpdateRequestStatusVariables): MutationRef<UpdateRequestStatusData, UpdateRequestStatusVariables>;
}
export const updateRequestStatusRef: UpdateRequestStatusRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateRequestStatusRef:
```typescript
const name = updateRequestStatusRef.operationName;
console.log(name);
```

### Variables
The `UpdateRequestStatus` mutation requires an argument of type `UpdateRequestStatusVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateRequestStatusVariables {
  id: UUIDString;
  status: string;
  reviewedBy: string;
}
```
### Return Type
Recall that executing the `UpdateRequestStatus` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateRequestStatusData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateRequestStatusData {
  request_update?: Request_Key | null;
}
```
### Using `UpdateRequestStatus`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateRequestStatus, UpdateRequestStatusVariables } from '@dataconnect/generated';

// The `UpdateRequestStatus` mutation requires an argument of type `UpdateRequestStatusVariables`:
const updateRequestStatusVars: UpdateRequestStatusVariables = {
  id: ..., 
  status: ..., 
  reviewedBy: ..., 
};

// Call the `updateRequestStatus()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateRequestStatus(updateRequestStatusVars);
// Variables can be defined inline as well.
const { data } = await updateRequestStatus({ id: ..., status: ..., reviewedBy: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateRequestStatus(dataConnect, updateRequestStatusVars);

console.log(data.request_update);

// Or, you can use the `Promise` API.
updateRequestStatus(updateRequestStatusVars).then((response) => {
  const data = response.data;
  console.log(data.request_update);
});
```

### Using `UpdateRequestStatus`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateRequestStatusRef, UpdateRequestStatusVariables } from '@dataconnect/generated';

// The `UpdateRequestStatus` mutation requires an argument of type `UpdateRequestStatusVariables`:
const updateRequestStatusVars: UpdateRequestStatusVariables = {
  id: ..., 
  status: ..., 
  reviewedBy: ..., 
};

// Call the `updateRequestStatusRef()` function to get a reference to the mutation.
const ref = updateRequestStatusRef(updateRequestStatusVars);
// Variables can be defined inline as well.
const ref = updateRequestStatusRef({ id: ..., status: ..., reviewedBy: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateRequestStatusRef(dataConnect, updateRequestStatusVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.request_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.request_update);
});
```

## CreateDailySale
You can execute the `CreateDailySale` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createDailySale(vars: CreateDailySaleVariables): MutationPromise<CreateDailySaleData, CreateDailySaleVariables>;

interface CreateDailySaleRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateDailySaleVariables): MutationRef<CreateDailySaleData, CreateDailySaleVariables>;
}
export const createDailySaleRef: CreateDailySaleRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createDailySale(dc: DataConnect, vars: CreateDailySaleVariables): MutationPromise<CreateDailySaleData, CreateDailySaleVariables>;

interface CreateDailySaleRef {
  ...
  (dc: DataConnect, vars: CreateDailySaleVariables): MutationRef<CreateDailySaleData, CreateDailySaleVariables>;
}
export const createDailySaleRef: CreateDailySaleRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createDailySaleRef:
```typescript
const name = createDailySaleRef.operationName;
console.log(name);
```

### Variables
The `CreateDailySale` mutation requires an argument of type `CreateDailySaleVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateDailySaleVariables {
  id: UUIDString;
  date: DateString;
  totalSale: number;
  systemTotal: number;
  manualTotal: number;
  saleIds?: string[] | null;
  entries?: string | null;
  note?: string | null;
  submittedById?: UUIDString | null;
  submittedByEmail: string;
  status: string;
}
```
### Return Type
Recall that executing the `CreateDailySale` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateDailySaleData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateDailySaleData {
  dailySale_insert: DailySale_Key;
}
```
### Using `CreateDailySale`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createDailySale, CreateDailySaleVariables } from '@dataconnect/generated';

// The `CreateDailySale` mutation requires an argument of type `CreateDailySaleVariables`:
const createDailySaleVars: CreateDailySaleVariables = {
  id: ..., 
  date: ..., 
  totalSale: ..., 
  systemTotal: ..., 
  manualTotal: ..., 
  saleIds: ..., // optional
  entries: ..., // optional
  note: ..., // optional
  submittedById: ..., // optional
  submittedByEmail: ..., 
  status: ..., 
};

// Call the `createDailySale()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createDailySale(createDailySaleVars);
// Variables can be defined inline as well.
const { data } = await createDailySale({ id: ..., date: ..., totalSale: ..., systemTotal: ..., manualTotal: ..., saleIds: ..., entries: ..., note: ..., submittedById: ..., submittedByEmail: ..., status: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createDailySale(dataConnect, createDailySaleVars);

console.log(data.dailySale_insert);

// Or, you can use the `Promise` API.
createDailySale(createDailySaleVars).then((response) => {
  const data = response.data;
  console.log(data.dailySale_insert);
});
```

### Using `CreateDailySale`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createDailySaleRef, CreateDailySaleVariables } from '@dataconnect/generated';

// The `CreateDailySale` mutation requires an argument of type `CreateDailySaleVariables`:
const createDailySaleVars: CreateDailySaleVariables = {
  id: ..., 
  date: ..., 
  totalSale: ..., 
  systemTotal: ..., 
  manualTotal: ..., 
  saleIds: ..., // optional
  entries: ..., // optional
  note: ..., // optional
  submittedById: ..., // optional
  submittedByEmail: ..., 
  status: ..., 
};

// Call the `createDailySaleRef()` function to get a reference to the mutation.
const ref = createDailySaleRef(createDailySaleVars);
// Variables can be defined inline as well.
const ref = createDailySaleRef({ id: ..., date: ..., totalSale: ..., systemTotal: ..., manualTotal: ..., saleIds: ..., entries: ..., note: ..., submittedById: ..., submittedByEmail: ..., status: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createDailySaleRef(dataConnect, createDailySaleVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.dailySale_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.dailySale_insert);
});
```

## UpdateDailySale
You can execute the `UpdateDailySale` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateDailySale(vars: UpdateDailySaleVariables): MutationPromise<UpdateDailySaleData, UpdateDailySaleVariables>;

interface UpdateDailySaleRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateDailySaleVariables): MutationRef<UpdateDailySaleData, UpdateDailySaleVariables>;
}
export const updateDailySaleRef: UpdateDailySaleRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateDailySale(dc: DataConnect, vars: UpdateDailySaleVariables): MutationPromise<UpdateDailySaleData, UpdateDailySaleVariables>;

interface UpdateDailySaleRef {
  ...
  (dc: DataConnect, vars: UpdateDailySaleVariables): MutationRef<UpdateDailySaleData, UpdateDailySaleVariables>;
}
export const updateDailySaleRef: UpdateDailySaleRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateDailySaleRef:
```typescript
const name = updateDailySaleRef.operationName;
console.log(name);
```

### Variables
The `UpdateDailySale` mutation requires an argument of type `UpdateDailySaleVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateDailySaleVariables {
  id: UUIDString;
  totalSale: number;
  systemTotal: number;
  manualTotal: number;
  saleIds?: string[] | null;
  entries?: string | null;
  note?: string | null;
  status: string;
  reviewedBy?: string | null;
}
```
### Return Type
Recall that executing the `UpdateDailySale` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateDailySaleData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateDailySaleData {
  dailySale_update?: DailySale_Key | null;
}
```
### Using `UpdateDailySale`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateDailySale, UpdateDailySaleVariables } from '@dataconnect/generated';

// The `UpdateDailySale` mutation requires an argument of type `UpdateDailySaleVariables`:
const updateDailySaleVars: UpdateDailySaleVariables = {
  id: ..., 
  totalSale: ..., 
  systemTotal: ..., 
  manualTotal: ..., 
  saleIds: ..., // optional
  entries: ..., // optional
  note: ..., // optional
  status: ..., 
  reviewedBy: ..., // optional
};

// Call the `updateDailySale()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateDailySale(updateDailySaleVars);
// Variables can be defined inline as well.
const { data } = await updateDailySale({ id: ..., totalSale: ..., systemTotal: ..., manualTotal: ..., saleIds: ..., entries: ..., note: ..., status: ..., reviewedBy: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateDailySale(dataConnect, updateDailySaleVars);

console.log(data.dailySale_update);

// Or, you can use the `Promise` API.
updateDailySale(updateDailySaleVars).then((response) => {
  const data = response.data;
  console.log(data.dailySale_update);
});
```

### Using `UpdateDailySale`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateDailySaleRef, UpdateDailySaleVariables } from '@dataconnect/generated';

// The `UpdateDailySale` mutation requires an argument of type `UpdateDailySaleVariables`:
const updateDailySaleVars: UpdateDailySaleVariables = {
  id: ..., 
  totalSale: ..., 
  systemTotal: ..., 
  manualTotal: ..., 
  saleIds: ..., // optional
  entries: ..., // optional
  note: ..., // optional
  status: ..., 
  reviewedBy: ..., // optional
};

// Call the `updateDailySaleRef()` function to get a reference to the mutation.
const ref = updateDailySaleRef(updateDailySaleVars);
// Variables can be defined inline as well.
const ref = updateDailySaleRef({ id: ..., totalSale: ..., systemTotal: ..., manualTotal: ..., saleIds: ..., entries: ..., note: ..., status: ..., reviewedBy: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateDailySaleRef(dataConnect, updateDailySaleVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.dailySale_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.dailySale_update);
});
```

## ReviewDailySale
You can execute the `ReviewDailySale` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
reviewDailySale(vars: ReviewDailySaleVariables): MutationPromise<ReviewDailySaleData, ReviewDailySaleVariables>;

interface ReviewDailySaleRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: ReviewDailySaleVariables): MutationRef<ReviewDailySaleData, ReviewDailySaleVariables>;
}
export const reviewDailySaleRef: ReviewDailySaleRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
reviewDailySale(dc: DataConnect, vars: ReviewDailySaleVariables): MutationPromise<ReviewDailySaleData, ReviewDailySaleVariables>;

interface ReviewDailySaleRef {
  ...
  (dc: DataConnect, vars: ReviewDailySaleVariables): MutationRef<ReviewDailySaleData, ReviewDailySaleVariables>;
}
export const reviewDailySaleRef: ReviewDailySaleRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the reviewDailySaleRef:
```typescript
const name = reviewDailySaleRef.operationName;
console.log(name);
```

### Variables
The `ReviewDailySale` mutation requires an argument of type `ReviewDailySaleVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface ReviewDailySaleVariables {
  id: UUIDString;
  status: string;
  reviewedBy: string;
}
```
### Return Type
Recall that executing the `ReviewDailySale` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `ReviewDailySaleData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface ReviewDailySaleData {
  dailySale_update?: DailySale_Key | null;
}
```
### Using `ReviewDailySale`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, reviewDailySale, ReviewDailySaleVariables } from '@dataconnect/generated';

// The `ReviewDailySale` mutation requires an argument of type `ReviewDailySaleVariables`:
const reviewDailySaleVars: ReviewDailySaleVariables = {
  id: ..., 
  status: ..., 
  reviewedBy: ..., 
};

// Call the `reviewDailySale()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await reviewDailySale(reviewDailySaleVars);
// Variables can be defined inline as well.
const { data } = await reviewDailySale({ id: ..., status: ..., reviewedBy: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await reviewDailySale(dataConnect, reviewDailySaleVars);

console.log(data.dailySale_update);

// Or, you can use the `Promise` API.
reviewDailySale(reviewDailySaleVars).then((response) => {
  const data = response.data;
  console.log(data.dailySale_update);
});
```

### Using `ReviewDailySale`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, reviewDailySaleRef, ReviewDailySaleVariables } from '@dataconnect/generated';

// The `ReviewDailySale` mutation requires an argument of type `ReviewDailySaleVariables`:
const reviewDailySaleVars: ReviewDailySaleVariables = {
  id: ..., 
  status: ..., 
  reviewedBy: ..., 
};

// Call the `reviewDailySaleRef()` function to get a reference to the mutation.
const ref = reviewDailySaleRef(reviewDailySaleVars);
// Variables can be defined inline as well.
const ref = reviewDailySaleRef({ id: ..., status: ..., reviewedBy: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = reviewDailySaleRef(dataConnect, reviewDailySaleVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.dailySale_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.dailySale_update);
});
```

## CreateSale
You can execute the `CreateSale` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createSale(vars: CreateSaleVariables): MutationPromise<CreateSaleData, CreateSaleVariables>;

interface CreateSaleRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateSaleVariables): MutationRef<CreateSaleData, CreateSaleVariables>;
}
export const createSaleRef: CreateSaleRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createSale(dc: DataConnect, vars: CreateSaleVariables): MutationPromise<CreateSaleData, CreateSaleVariables>;

interface CreateSaleRef {
  ...
  (dc: DataConnect, vars: CreateSaleVariables): MutationRef<CreateSaleData, CreateSaleVariables>;
}
export const createSaleRef: CreateSaleRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createSaleRef:
```typescript
const name = createSaleRef.operationName;
console.log(name);
```

### Variables
The `CreateSale` mutation requires an argument of type `CreateSaleVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateSaleVariables {
  id: UUIDString;
  date: DateString;
  buyerName: string;
  phone: string;
  email?: string | null;
  total: number;
  note?: string | null;
  status: string;
  soldById?: UUIDString | null;
  soldByEmail?: string | null;
}
```
### Return Type
Recall that executing the `CreateSale` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateSaleData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateSaleData {
  sale_insert: Sale_Key;
}
```
### Using `CreateSale`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createSale, CreateSaleVariables } from '@dataconnect/generated';

// The `CreateSale` mutation requires an argument of type `CreateSaleVariables`:
const createSaleVars: CreateSaleVariables = {
  id: ..., 
  date: ..., 
  buyerName: ..., 
  phone: ..., 
  email: ..., // optional
  total: ..., 
  note: ..., // optional
  status: ..., 
  soldById: ..., // optional
  soldByEmail: ..., // optional
};

// Call the `createSale()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createSale(createSaleVars);
// Variables can be defined inline as well.
const { data } = await createSale({ id: ..., date: ..., buyerName: ..., phone: ..., email: ..., total: ..., note: ..., status: ..., soldById: ..., soldByEmail: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createSale(dataConnect, createSaleVars);

console.log(data.sale_insert);

// Or, you can use the `Promise` API.
createSale(createSaleVars).then((response) => {
  const data = response.data;
  console.log(data.sale_insert);
});
```

### Using `CreateSale`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createSaleRef, CreateSaleVariables } from '@dataconnect/generated';

// The `CreateSale` mutation requires an argument of type `CreateSaleVariables`:
const createSaleVars: CreateSaleVariables = {
  id: ..., 
  date: ..., 
  buyerName: ..., 
  phone: ..., 
  email: ..., // optional
  total: ..., 
  note: ..., // optional
  status: ..., 
  soldById: ..., // optional
  soldByEmail: ..., // optional
};

// Call the `createSaleRef()` function to get a reference to the mutation.
const ref = createSaleRef(createSaleVars);
// Variables can be defined inline as well.
const ref = createSaleRef({ id: ..., date: ..., buyerName: ..., phone: ..., email: ..., total: ..., note: ..., status: ..., soldById: ..., soldByEmail: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createSaleRef(dataConnect, createSaleVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.sale_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.sale_insert);
});
```

## CreateSaleItem
You can execute the `CreateSaleItem` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createSaleItem(vars: CreateSaleItemVariables): MutationPromise<CreateSaleItemData, CreateSaleItemVariables>;

interface CreateSaleItemRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateSaleItemVariables): MutationRef<CreateSaleItemData, CreateSaleItemVariables>;
}
export const createSaleItemRef: CreateSaleItemRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createSaleItem(dc: DataConnect, vars: CreateSaleItemVariables): MutationPromise<CreateSaleItemData, CreateSaleItemVariables>;

interface CreateSaleItemRef {
  ...
  (dc: DataConnect, vars: CreateSaleItemVariables): MutationRef<CreateSaleItemData, CreateSaleItemVariables>;
}
export const createSaleItemRef: CreateSaleItemRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createSaleItemRef:
```typescript
const name = createSaleItemRef.operationName;
console.log(name);
```

### Variables
The `CreateSaleItem` mutation requires an argument of type `CreateSaleItemVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateSaleItemVariables {
  id: UUIDString;
  saleId: UUIDString;
  productId: UUIDString;
  name: string;
  quantity: number;
  price: number;
}
```
### Return Type
Recall that executing the `CreateSaleItem` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateSaleItemData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateSaleItemData {
  saleItem_insert: SaleItem_Key;
}
```
### Using `CreateSaleItem`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createSaleItem, CreateSaleItemVariables } from '@dataconnect/generated';

// The `CreateSaleItem` mutation requires an argument of type `CreateSaleItemVariables`:
const createSaleItemVars: CreateSaleItemVariables = {
  id: ..., 
  saleId: ..., 
  productId: ..., 
  name: ..., 
  quantity: ..., 
  price: ..., 
};

// Call the `createSaleItem()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createSaleItem(createSaleItemVars);
// Variables can be defined inline as well.
const { data } = await createSaleItem({ id: ..., saleId: ..., productId: ..., name: ..., quantity: ..., price: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createSaleItem(dataConnect, createSaleItemVars);

console.log(data.saleItem_insert);

// Or, you can use the `Promise` API.
createSaleItem(createSaleItemVars).then((response) => {
  const data = response.data;
  console.log(data.saleItem_insert);
});
```

### Using `CreateSaleItem`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createSaleItemRef, CreateSaleItemVariables } from '@dataconnect/generated';

// The `CreateSaleItem` mutation requires an argument of type `CreateSaleItemVariables`:
const createSaleItemVars: CreateSaleItemVariables = {
  id: ..., 
  saleId: ..., 
  productId: ..., 
  name: ..., 
  quantity: ..., 
  price: ..., 
};

// Call the `createSaleItemRef()` function to get a reference to the mutation.
const ref = createSaleItemRef(createSaleItemVars);
// Variables can be defined inline as well.
const ref = createSaleItemRef({ id: ..., saleId: ..., productId: ..., name: ..., quantity: ..., price: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createSaleItemRef(dataConnect, createSaleItemVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.saleItem_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.saleItem_insert);
});
```

## UpdateSale
You can execute the `UpdateSale` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateSale(vars: UpdateSaleVariables): MutationPromise<UpdateSaleData, UpdateSaleVariables>;

interface UpdateSaleRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateSaleVariables): MutationRef<UpdateSaleData, UpdateSaleVariables>;
}
export const updateSaleRef: UpdateSaleRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateSale(dc: DataConnect, vars: UpdateSaleVariables): MutationPromise<UpdateSaleData, UpdateSaleVariables>;

interface UpdateSaleRef {
  ...
  (dc: DataConnect, vars: UpdateSaleVariables): MutationRef<UpdateSaleData, UpdateSaleVariables>;
}
export const updateSaleRef: UpdateSaleRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateSaleRef:
```typescript
const name = updateSaleRef.operationName;
console.log(name);
```

### Variables
The `UpdateSale` mutation requires an argument of type `UpdateSaleVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateSaleVariables {
  id: UUIDString;
  date: DateString;
  buyerName: string;
  phone: string;
  email?: string | null;
  total: number;
  note?: string | null;
  status: string;
  reviewedBy?: string | null;
}
```
### Return Type
Recall that executing the `UpdateSale` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateSaleData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateSaleData {
  sale_update?: Sale_Key | null;
}
```
### Using `UpdateSale`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateSale, UpdateSaleVariables } from '@dataconnect/generated';

// The `UpdateSale` mutation requires an argument of type `UpdateSaleVariables`:
const updateSaleVars: UpdateSaleVariables = {
  id: ..., 
  date: ..., 
  buyerName: ..., 
  phone: ..., 
  email: ..., // optional
  total: ..., 
  note: ..., // optional
  status: ..., 
  reviewedBy: ..., // optional
};

// Call the `updateSale()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateSale(updateSaleVars);
// Variables can be defined inline as well.
const { data } = await updateSale({ id: ..., date: ..., buyerName: ..., phone: ..., email: ..., total: ..., note: ..., status: ..., reviewedBy: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateSale(dataConnect, updateSaleVars);

console.log(data.sale_update);

// Or, you can use the `Promise` API.
updateSale(updateSaleVars).then((response) => {
  const data = response.data;
  console.log(data.sale_update);
});
```

### Using `UpdateSale`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateSaleRef, UpdateSaleVariables } from '@dataconnect/generated';

// The `UpdateSale` mutation requires an argument of type `UpdateSaleVariables`:
const updateSaleVars: UpdateSaleVariables = {
  id: ..., 
  date: ..., 
  buyerName: ..., 
  phone: ..., 
  email: ..., // optional
  total: ..., 
  note: ..., // optional
  status: ..., 
  reviewedBy: ..., // optional
};

// Call the `updateSaleRef()` function to get a reference to the mutation.
const ref = updateSaleRef(updateSaleVars);
// Variables can be defined inline as well.
const ref = updateSaleRef({ id: ..., date: ..., buyerName: ..., phone: ..., email: ..., total: ..., note: ..., status: ..., reviewedBy: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateSaleRef(dataConnect, updateSaleVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.sale_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.sale_update);
});
```

## DeleteSale
You can execute the `DeleteSale` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteSale(vars: DeleteSaleVariables): MutationPromise<DeleteSaleData, DeleteSaleVariables>;

interface DeleteSaleRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteSaleVariables): MutationRef<DeleteSaleData, DeleteSaleVariables>;
}
export const deleteSaleRef: DeleteSaleRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteSale(dc: DataConnect, vars: DeleteSaleVariables): MutationPromise<DeleteSaleData, DeleteSaleVariables>;

interface DeleteSaleRef {
  ...
  (dc: DataConnect, vars: DeleteSaleVariables): MutationRef<DeleteSaleData, DeleteSaleVariables>;
}
export const deleteSaleRef: DeleteSaleRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteSaleRef:
```typescript
const name = deleteSaleRef.operationName;
console.log(name);
```

### Variables
The `DeleteSale` mutation requires an argument of type `DeleteSaleVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteSaleVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteSale` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteSaleData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteSaleData {
  sale_delete?: Sale_Key | null;
}
```
### Using `DeleteSale`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteSale, DeleteSaleVariables } from '@dataconnect/generated';

// The `DeleteSale` mutation requires an argument of type `DeleteSaleVariables`:
const deleteSaleVars: DeleteSaleVariables = {
  id: ..., 
};

// Call the `deleteSale()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteSale(deleteSaleVars);
// Variables can be defined inline as well.
const { data } = await deleteSale({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteSale(dataConnect, deleteSaleVars);

console.log(data.sale_delete);

// Or, you can use the `Promise` API.
deleteSale(deleteSaleVars).then((response) => {
  const data = response.data;
  console.log(data.sale_delete);
});
```

### Using `DeleteSale`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteSaleRef, DeleteSaleVariables } from '@dataconnect/generated';

// The `DeleteSale` mutation requires an argument of type `DeleteSaleVariables`:
const deleteSaleVars: DeleteSaleVariables = {
  id: ..., 
};

// Call the `deleteSaleRef()` function to get a reference to the mutation.
const ref = deleteSaleRef(deleteSaleVars);
// Variables can be defined inline as well.
const ref = deleteSaleRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteSaleRef(dataConnect, deleteSaleVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.sale_delete);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.sale_delete);
});
```

## DeleteSaleItem
You can execute the `DeleteSaleItem` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
deleteSaleItem(vars: DeleteSaleItemVariables): MutationPromise<DeleteSaleItemData, DeleteSaleItemVariables>;

interface DeleteSaleItemRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteSaleItemVariables): MutationRef<DeleteSaleItemData, DeleteSaleItemVariables>;
}
export const deleteSaleItemRef: DeleteSaleItemRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
deleteSaleItem(dc: DataConnect, vars: DeleteSaleItemVariables): MutationPromise<DeleteSaleItemData, DeleteSaleItemVariables>;

interface DeleteSaleItemRef {
  ...
  (dc: DataConnect, vars: DeleteSaleItemVariables): MutationRef<DeleteSaleItemData, DeleteSaleItemVariables>;
}
export const deleteSaleItemRef: DeleteSaleItemRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the deleteSaleItemRef:
```typescript
const name = deleteSaleItemRef.operationName;
console.log(name);
```

### Variables
The `DeleteSaleItem` mutation requires an argument of type `DeleteSaleItemVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface DeleteSaleItemVariables {
  id: UUIDString;
}
```
### Return Type
Recall that executing the `DeleteSaleItem` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `DeleteSaleItemData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface DeleteSaleItemData {
  saleItem_delete?: SaleItem_Key | null;
}
```
### Using `DeleteSaleItem`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, deleteSaleItem, DeleteSaleItemVariables } from '@dataconnect/generated';

// The `DeleteSaleItem` mutation requires an argument of type `DeleteSaleItemVariables`:
const deleteSaleItemVars: DeleteSaleItemVariables = {
  id: ..., 
};

// Call the `deleteSaleItem()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await deleteSaleItem(deleteSaleItemVars);
// Variables can be defined inline as well.
const { data } = await deleteSaleItem({ id: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await deleteSaleItem(dataConnect, deleteSaleItemVars);

console.log(data.saleItem_delete);

// Or, you can use the `Promise` API.
deleteSaleItem(deleteSaleItemVars).then((response) => {
  const data = response.data;
  console.log(data.saleItem_delete);
});
```

### Using `DeleteSaleItem`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, deleteSaleItemRef, DeleteSaleItemVariables } from '@dataconnect/generated';

// The `DeleteSaleItem` mutation requires an argument of type `DeleteSaleItemVariables`:
const deleteSaleItemVars: DeleteSaleItemVariables = {
  id: ..., 
};

// Call the `deleteSaleItemRef()` function to get a reference to the mutation.
const ref = deleteSaleItemRef(deleteSaleItemVars);
// Variables can be defined inline as well.
const ref = deleteSaleItemRef({ id: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = deleteSaleItemRef(dataConnect, deleteSaleItemVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.saleItem_delete);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.saleItem_delete);
});
```

## CreateCustomer
You can execute the `CreateCustomer` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createCustomer(vars: CreateCustomerVariables): MutationPromise<CreateCustomerData, CreateCustomerVariables>;

interface CreateCustomerRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateCustomerVariables): MutationRef<CreateCustomerData, CreateCustomerVariables>;
}
export const createCustomerRef: CreateCustomerRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createCustomer(dc: DataConnect, vars: CreateCustomerVariables): MutationPromise<CreateCustomerData, CreateCustomerVariables>;

interface CreateCustomerRef {
  ...
  (dc: DataConnect, vars: CreateCustomerVariables): MutationRef<CreateCustomerData, CreateCustomerVariables>;
}
export const createCustomerRef: CreateCustomerRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createCustomerRef:
```typescript
const name = createCustomerRef.operationName;
console.log(name);
```

### Variables
The `CreateCustomer` mutation requires an argument of type `CreateCustomerVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateCustomerVariables {
  id: UUIDString;
  name: string;
  phone: string;
  email?: string | null;
  totalSpent: number;
  purchaseCount: number;
  lastPurchaseAt?: TimestampString | null;
  profileId?: UUIDString | null;
}
```
### Return Type
Recall that executing the `CreateCustomer` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateCustomerData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateCustomerData {
  customer_insert: Customer_Key;
}
```
### Using `CreateCustomer`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createCustomer, CreateCustomerVariables } from '@dataconnect/generated';

// The `CreateCustomer` mutation requires an argument of type `CreateCustomerVariables`:
const createCustomerVars: CreateCustomerVariables = {
  id: ..., 
  name: ..., 
  phone: ..., 
  email: ..., // optional
  totalSpent: ..., 
  purchaseCount: ..., 
  lastPurchaseAt: ..., // optional
  profileId: ..., // optional
};

// Call the `createCustomer()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createCustomer(createCustomerVars);
// Variables can be defined inline as well.
const { data } = await createCustomer({ id: ..., name: ..., phone: ..., email: ..., totalSpent: ..., purchaseCount: ..., lastPurchaseAt: ..., profileId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createCustomer(dataConnect, createCustomerVars);

console.log(data.customer_insert);

// Or, you can use the `Promise` API.
createCustomer(createCustomerVars).then((response) => {
  const data = response.data;
  console.log(data.customer_insert);
});
```

### Using `CreateCustomer`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createCustomerRef, CreateCustomerVariables } from '@dataconnect/generated';

// The `CreateCustomer` mutation requires an argument of type `CreateCustomerVariables`:
const createCustomerVars: CreateCustomerVariables = {
  id: ..., 
  name: ..., 
  phone: ..., 
  email: ..., // optional
  totalSpent: ..., 
  purchaseCount: ..., 
  lastPurchaseAt: ..., // optional
  profileId: ..., // optional
};

// Call the `createCustomerRef()` function to get a reference to the mutation.
const ref = createCustomerRef(createCustomerVars);
// Variables can be defined inline as well.
const ref = createCustomerRef({ id: ..., name: ..., phone: ..., email: ..., totalSpent: ..., purchaseCount: ..., lastPurchaseAt: ..., profileId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createCustomerRef(dataConnect, createCustomerVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.customer_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.customer_insert);
});
```

## UpdateCustomer
You can execute the `UpdateCustomer` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
updateCustomer(vars: UpdateCustomerVariables): MutationPromise<UpdateCustomerData, UpdateCustomerVariables>;

interface UpdateCustomerRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateCustomerVariables): MutationRef<UpdateCustomerData, UpdateCustomerVariables>;
}
export const updateCustomerRef: UpdateCustomerRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
updateCustomer(dc: DataConnect, vars: UpdateCustomerVariables): MutationPromise<UpdateCustomerData, UpdateCustomerVariables>;

interface UpdateCustomerRef {
  ...
  (dc: DataConnect, vars: UpdateCustomerVariables): MutationRef<UpdateCustomerData, UpdateCustomerVariables>;
}
export const updateCustomerRef: UpdateCustomerRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the updateCustomerRef:
```typescript
const name = updateCustomerRef.operationName;
console.log(name);
```

### Variables
The `UpdateCustomer` mutation requires an argument of type `UpdateCustomerVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface UpdateCustomerVariables {
  id: UUIDString;
  name: string;
  phone: string;
  email?: string | null;
  totalSpent: number;
  purchaseCount: number;
  lastPurchaseAt?: TimestampString | null;
}
```
### Return Type
Recall that executing the `UpdateCustomer` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `UpdateCustomerData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface UpdateCustomerData {
  customer_update?: Customer_Key | null;
}
```
### Using `UpdateCustomer`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, updateCustomer, UpdateCustomerVariables } from '@dataconnect/generated';

// The `UpdateCustomer` mutation requires an argument of type `UpdateCustomerVariables`:
const updateCustomerVars: UpdateCustomerVariables = {
  id: ..., 
  name: ..., 
  phone: ..., 
  email: ..., // optional
  totalSpent: ..., 
  purchaseCount: ..., 
  lastPurchaseAt: ..., // optional
};

// Call the `updateCustomer()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await updateCustomer(updateCustomerVars);
// Variables can be defined inline as well.
const { data } = await updateCustomer({ id: ..., name: ..., phone: ..., email: ..., totalSpent: ..., purchaseCount: ..., lastPurchaseAt: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await updateCustomer(dataConnect, updateCustomerVars);

console.log(data.customer_update);

// Or, you can use the `Promise` API.
updateCustomer(updateCustomerVars).then((response) => {
  const data = response.data;
  console.log(data.customer_update);
});
```

### Using `UpdateCustomer`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, updateCustomerRef, UpdateCustomerVariables } from '@dataconnect/generated';

// The `UpdateCustomer` mutation requires an argument of type `UpdateCustomerVariables`:
const updateCustomerVars: UpdateCustomerVariables = {
  id: ..., 
  name: ..., 
  phone: ..., 
  email: ..., // optional
  totalSpent: ..., 
  purchaseCount: ..., 
  lastPurchaseAt: ..., // optional
};

// Call the `updateCustomerRef()` function to get a reference to the mutation.
const ref = updateCustomerRef(updateCustomerVars);
// Variables can be defined inline as well.
const ref = updateCustomerRef({ id: ..., name: ..., phone: ..., email: ..., totalSpent: ..., purchaseCount: ..., lastPurchaseAt: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = updateCustomerRef(dataConnect, updateCustomerVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.customer_update);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.customer_update);
});
```

## CreateStockMovement
You can execute the `CreateStockMovement` mutation using the following action shortcut function, or by calling `executeMutation()` after calling the following `MutationRef` function, both of which are defined in [dataconnect-generated/index.d.ts](./index.d.ts):
```typescript
createStockMovement(vars: CreateStockMovementVariables): MutationPromise<CreateStockMovementData, CreateStockMovementVariables>;

interface CreateStockMovementRef {
  ...
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateStockMovementVariables): MutationRef<CreateStockMovementData, CreateStockMovementVariables>;
}
export const createStockMovementRef: CreateStockMovementRef;
```
You can also pass in a `DataConnect` instance to the action shortcut function or `MutationRef` function.
```typescript
createStockMovement(dc: DataConnect, vars: CreateStockMovementVariables): MutationPromise<CreateStockMovementData, CreateStockMovementVariables>;

interface CreateStockMovementRef {
  ...
  (dc: DataConnect, vars: CreateStockMovementVariables): MutationRef<CreateStockMovementData, CreateStockMovementVariables>;
}
export const createStockMovementRef: CreateStockMovementRef;
```

If you need the name of the operation without creating a ref, you can retrieve the operation name by calling the `operationName` property on the createStockMovementRef:
```typescript
const name = createStockMovementRef.operationName;
console.log(name);
```

### Variables
The `CreateStockMovement` mutation requires an argument of type `CreateStockMovementVariables`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:

```typescript
export interface CreateStockMovementVariables {
  id: UUIDString;
  type: string;
  productId: UUIDString;
  productName: string;
  quantity: number;
  rate: number;
  amount: number;
  supplier?: string | null;
  date?: DateString | null;
  orderNumber?: string | null;
  requestId?: string | null;
}
```
### Return Type
Recall that executing the `CreateStockMovement` mutation returns a `MutationPromise` that resolves to an object with a `data` property.

The `data` property is an object of type `CreateStockMovementData`, which is defined in [dataconnect-generated/index.d.ts](./index.d.ts). It has the following fields:
```typescript
export interface CreateStockMovementData {
  stockMovement_insert: StockMovement_Key;
}
```
### Using `CreateStockMovement`'s action shortcut function

```typescript
import { getDataConnect } from 'firebase/data-connect';
import { connectorConfig, createStockMovement, CreateStockMovementVariables } from '@dataconnect/generated';

// The `CreateStockMovement` mutation requires an argument of type `CreateStockMovementVariables`:
const createStockMovementVars: CreateStockMovementVariables = {
  id: ..., 
  type: ..., 
  productId: ..., 
  productName: ..., 
  quantity: ..., 
  rate: ..., 
  amount: ..., 
  supplier: ..., // optional
  date: ..., // optional
  orderNumber: ..., // optional
  requestId: ..., // optional
};

// Call the `createStockMovement()` function to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await createStockMovement(createStockMovementVars);
// Variables can be defined inline as well.
const { data } = await createStockMovement({ id: ..., type: ..., productId: ..., productName: ..., quantity: ..., rate: ..., amount: ..., supplier: ..., date: ..., orderNumber: ..., requestId: ..., });

// You can also pass in a `DataConnect` instance to the action shortcut function.
const dataConnect = getDataConnect(connectorConfig);
const { data } = await createStockMovement(dataConnect, createStockMovementVars);

console.log(data.stockMovement_insert);

// Or, you can use the `Promise` API.
createStockMovement(createStockMovementVars).then((response) => {
  const data = response.data;
  console.log(data.stockMovement_insert);
});
```

### Using `CreateStockMovement`'s `MutationRef` function

```typescript
import { getDataConnect, executeMutation } from 'firebase/data-connect';
import { connectorConfig, createStockMovementRef, CreateStockMovementVariables } from '@dataconnect/generated';

// The `CreateStockMovement` mutation requires an argument of type `CreateStockMovementVariables`:
const createStockMovementVars: CreateStockMovementVariables = {
  id: ..., 
  type: ..., 
  productId: ..., 
  productName: ..., 
  quantity: ..., 
  rate: ..., 
  amount: ..., 
  supplier: ..., // optional
  date: ..., // optional
  orderNumber: ..., // optional
  requestId: ..., // optional
};

// Call the `createStockMovementRef()` function to get a reference to the mutation.
const ref = createStockMovementRef(createStockMovementVars);
// Variables can be defined inline as well.
const ref = createStockMovementRef({ id: ..., type: ..., productId: ..., productName: ..., quantity: ..., rate: ..., amount: ..., supplier: ..., date: ..., orderNumber: ..., requestId: ..., });

// You can also pass in a `DataConnect` instance to the `MutationRef` function.
const dataConnect = getDataConnect(connectorConfig);
const ref = createStockMovementRef(dataConnect, createStockMovementVars);

// Call `executeMutation()` on the reference to execute the mutation.
// You can use the `await` keyword to wait for the promise to resolve.
const { data } = await executeMutation(ref);

console.log(data.stockMovement_insert);

// Or, you can use the `Promise` API.
executeMutation(ref).then((response) => {
  const data = response.data;
  console.log(data.stockMovement_insert);
});
```

