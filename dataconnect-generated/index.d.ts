import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface CreateCustomerData {
  customer_insert: Customer_Key;
}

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

export interface CreateDailySaleData {
  dailySale_insert: DailySale_Key;
}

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

export interface CreateOrderData {
  order_insert: Order_Key;
}

export interface CreateOrderItemData {
  orderItem_insert: OrderItem_Key;
}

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

export interface CreateProductCostData {
  productCost_insert: ProductCost_Key;
}

export interface CreateProductCostVariables {
  id: UUIDString;
  costPrice: number;
  productId: UUIDString;
}

export interface CreateProductData {
  product_insert: Product_Key;
}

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

export interface CreateProfileData {
  profile_insert: Profile_Key;
}

export interface CreateProfileVariables {
  id: UUIDString;
  firebaseUid: string;
  email: string;
  displayName?: string | null;
  role?: string | null;
}

export interface CreateRequestData {
  request_insert: Request_Key;
}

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

export interface CreateSaleData {
  sale_insert: Sale_Key;
}

export interface CreateSaleItemData {
  saleItem_insert: SaleItem_Key;
}

export interface CreateSaleItemVariables {
  id: UUIDString;
  saleId: UUIDString;
  productId: UUIDString;
  name: string;
  quantity: number;
  price: number;
}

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

export interface CreateStockMovementData {
  stockMovement_insert: StockMovement_Key;
}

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

export interface Customer_Key {
  id: UUIDString;
  __typename?: 'Customer_Key';
}

export interface DailySale_Key {
  id: UUIDString;
  __typename?: 'DailySale_Key';
}

export interface DecrementStockData {
  product_update?: Product_Key | null;
}

export interface DecrementStockVariables {
  id: UUIDString;
  stock: number;
}

export interface DeleteOrderData {
  order_delete?: Order_Key | null;
}

export interface DeleteOrderItemData {
  orderItem_delete?: OrderItem_Key | null;
}

export interface DeleteOrderItemVariables {
  id: UUIDString;
}

export interface DeleteOrderVariables {
  id: UUIDString;
}

export interface DeleteProductCostData {
  productCost_delete?: ProductCost_Key | null;
}

export interface DeleteProductCostVariables {
  id: UUIDString;
}

export interface DeleteProductData {
  product_delete?: Product_Key | null;
}

export interface DeleteProductVariables {
  id: UUIDString;
}

export interface DeleteSaleData {
  sale_delete?: Sale_Key | null;
}

export interface DeleteSaleItemData {
  saleItem_delete?: SaleItem_Key | null;
}

export interface DeleteSaleItemVariables {
  id: UUIDString;
}

export interface DeleteSaleVariables {
  id: UUIDString;
}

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

export interface GetProfileByFirebaseUidVariables {
  firebaseUid: string;
}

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

export interface OrderItem_Key {
  id: UUIDString;
  __typename?: 'OrderItem_Key';
}

export interface Order_Key {
  id: UUIDString;
  __typename?: 'Order_Key';
}

export interface ProductCost_Key {
  id: UUIDString;
  __typename?: 'ProductCost_Key';
}

export interface Product_Key {
  id: UUIDString;
  __typename?: 'Product_Key';
}

export interface Profile_Key {
  id: UUIDString;
  __typename?: 'Profile_Key';
}

export interface Request_Key {
  id: UUIDString;
  __typename?: 'Request_Key';
}

export interface ReviewDailySaleData {
  dailySale_update?: DailySale_Key | null;
}

export interface ReviewDailySaleVariables {
  id: UUIDString;
  status: string;
  reviewedBy: string;
}

export interface SaleItem_Key {
  id: UUIDString;
  __typename?: 'SaleItem_Key';
}

export interface Sale_Key {
  id: UUIDString;
  __typename?: 'Sale_Key';
}

export interface StockMovement_Key {
  id: UUIDString;
  __typename?: 'StockMovement_Key';
}

export interface UpdateCustomerData {
  customer_update?: Customer_Key | null;
}

export interface UpdateCustomerVariables {
  id: UUIDString;
  name: string;
  phone: string;
  email?: string | null;
  totalSpent: number;
  purchaseCount: number;
  lastPurchaseAt?: TimestampString | null;
}

export interface UpdateDailySaleData {
  dailySale_update?: DailySale_Key | null;
}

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

export interface UpdateOrderStatusData {
  order_update?: Order_Key | null;
}

export interface UpdateOrderStatusVariables {
  id: UUIDString;
  status: string;
}

export interface UpdateProductCostData {
  productCost_update?: ProductCost_Key | null;
}

export interface UpdateProductCostVariables {
  id: UUIDString;
  costPrice: number;
}

export interface UpdateProductData {
  product_update?: Product_Key | null;
}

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

export interface UpdateProfileRoleData {
  profile_update?: Profile_Key | null;
}

export interface UpdateProfileRoleVariables {
  id: UUIDString;
  role: string;
}

export interface UpdateRequestStatusData {
  request_update?: Request_Key | null;
}

export interface UpdateRequestStatusVariables {
  id: UUIDString;
  status: string;
  reviewedBy: string;
}

export interface UpdateSaleData {
  sale_update?: Sale_Key | null;
}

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

interface CreateProfileRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateProfileVariables): MutationRef<CreateProfileData, CreateProfileVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateProfileVariables): MutationRef<CreateProfileData, CreateProfileVariables>;
  operationName: string;
}
export const createProfileRef: CreateProfileRef;

export function createProfile(vars: CreateProfileVariables): MutationPromise<CreateProfileData, CreateProfileVariables>;
export function createProfile(dc: DataConnect, vars: CreateProfileVariables): MutationPromise<CreateProfileData, CreateProfileVariables>;

interface UpdateProfileRoleRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateProfileRoleVariables): MutationRef<UpdateProfileRoleData, UpdateProfileRoleVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateProfileRoleVariables): MutationRef<UpdateProfileRoleData, UpdateProfileRoleVariables>;
  operationName: string;
}
export const updateProfileRoleRef: UpdateProfileRoleRef;

export function updateProfileRole(vars: UpdateProfileRoleVariables): MutationPromise<UpdateProfileRoleData, UpdateProfileRoleVariables>;
export function updateProfileRole(dc: DataConnect, vars: UpdateProfileRoleVariables): MutationPromise<UpdateProfileRoleData, UpdateProfileRoleVariables>;

interface CreateProductRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateProductVariables): MutationRef<CreateProductData, CreateProductVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateProductVariables): MutationRef<CreateProductData, CreateProductVariables>;
  operationName: string;
}
export const createProductRef: CreateProductRef;

export function createProduct(vars: CreateProductVariables): MutationPromise<CreateProductData, CreateProductVariables>;
export function createProduct(dc: DataConnect, vars: CreateProductVariables): MutationPromise<CreateProductData, CreateProductVariables>;

interface UpdateProductRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateProductVariables): MutationRef<UpdateProductData, UpdateProductVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateProductVariables): MutationRef<UpdateProductData, UpdateProductVariables>;
  operationName: string;
}
export const updateProductRef: UpdateProductRef;

export function updateProduct(vars: UpdateProductVariables): MutationPromise<UpdateProductData, UpdateProductVariables>;
export function updateProduct(dc: DataConnect, vars: UpdateProductVariables): MutationPromise<UpdateProductData, UpdateProductVariables>;

interface DeleteProductRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteProductVariables): MutationRef<DeleteProductData, DeleteProductVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteProductVariables): MutationRef<DeleteProductData, DeleteProductVariables>;
  operationName: string;
}
export const deleteProductRef: DeleteProductRef;

export function deleteProduct(vars: DeleteProductVariables): MutationPromise<DeleteProductData, DeleteProductVariables>;
export function deleteProduct(dc: DataConnect, vars: DeleteProductVariables): MutationPromise<DeleteProductData, DeleteProductVariables>;

interface CreateProductCostRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateProductCostVariables): MutationRef<CreateProductCostData, CreateProductCostVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateProductCostVariables): MutationRef<CreateProductCostData, CreateProductCostVariables>;
  operationName: string;
}
export const createProductCostRef: CreateProductCostRef;

export function createProductCost(vars: CreateProductCostVariables): MutationPromise<CreateProductCostData, CreateProductCostVariables>;
export function createProductCost(dc: DataConnect, vars: CreateProductCostVariables): MutationPromise<CreateProductCostData, CreateProductCostVariables>;

interface UpdateProductCostRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateProductCostVariables): MutationRef<UpdateProductCostData, UpdateProductCostVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateProductCostVariables): MutationRef<UpdateProductCostData, UpdateProductCostVariables>;
  operationName: string;
}
export const updateProductCostRef: UpdateProductCostRef;

export function updateProductCost(vars: UpdateProductCostVariables): MutationPromise<UpdateProductCostData, UpdateProductCostVariables>;
export function updateProductCost(dc: DataConnect, vars: UpdateProductCostVariables): MutationPromise<UpdateProductCostData, UpdateProductCostVariables>;

interface DeleteProductCostRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteProductCostVariables): MutationRef<DeleteProductCostData, DeleteProductCostVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteProductCostVariables): MutationRef<DeleteProductCostData, DeleteProductCostVariables>;
  operationName: string;
}
export const deleteProductCostRef: DeleteProductCostRef;

export function deleteProductCost(vars: DeleteProductCostVariables): MutationPromise<DeleteProductCostData, DeleteProductCostVariables>;
export function deleteProductCost(dc: DataConnect, vars: DeleteProductCostVariables): MutationPromise<DeleteProductCostData, DeleteProductCostVariables>;

interface CreateOrderRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateOrderVariables): MutationRef<CreateOrderData, CreateOrderVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateOrderVariables): MutationRef<CreateOrderData, CreateOrderVariables>;
  operationName: string;
}
export const createOrderRef: CreateOrderRef;

export function createOrder(vars: CreateOrderVariables): MutationPromise<CreateOrderData, CreateOrderVariables>;
export function createOrder(dc: DataConnect, vars: CreateOrderVariables): MutationPromise<CreateOrderData, CreateOrderVariables>;

interface CreateOrderItemRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateOrderItemVariables): MutationRef<CreateOrderItemData, CreateOrderItemVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateOrderItemVariables): MutationRef<CreateOrderItemData, CreateOrderItemVariables>;
  operationName: string;
}
export const createOrderItemRef: CreateOrderItemRef;

export function createOrderItem(vars: CreateOrderItemVariables): MutationPromise<CreateOrderItemData, CreateOrderItemVariables>;
export function createOrderItem(dc: DataConnect, vars: CreateOrderItemVariables): MutationPromise<CreateOrderItemData, CreateOrderItemVariables>;

interface DecrementStockRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DecrementStockVariables): MutationRef<DecrementStockData, DecrementStockVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DecrementStockVariables): MutationRef<DecrementStockData, DecrementStockVariables>;
  operationName: string;
}
export const decrementStockRef: DecrementStockRef;

export function decrementStock(vars: DecrementStockVariables): MutationPromise<DecrementStockData, DecrementStockVariables>;
export function decrementStock(dc: DataConnect, vars: DecrementStockVariables): MutationPromise<DecrementStockData, DecrementStockVariables>;

interface DeleteOrderRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteOrderVariables): MutationRef<DeleteOrderData, DeleteOrderVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteOrderVariables): MutationRef<DeleteOrderData, DeleteOrderVariables>;
  operationName: string;
}
export const deleteOrderRef: DeleteOrderRef;

export function deleteOrder(vars: DeleteOrderVariables): MutationPromise<DeleteOrderData, DeleteOrderVariables>;
export function deleteOrder(dc: DataConnect, vars: DeleteOrderVariables): MutationPromise<DeleteOrderData, DeleteOrderVariables>;

interface DeleteOrderItemRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteOrderItemVariables): MutationRef<DeleteOrderItemData, DeleteOrderItemVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteOrderItemVariables): MutationRef<DeleteOrderItemData, DeleteOrderItemVariables>;
  operationName: string;
}
export const deleteOrderItemRef: DeleteOrderItemRef;

export function deleteOrderItem(vars: DeleteOrderItemVariables): MutationPromise<DeleteOrderItemData, DeleteOrderItemVariables>;
export function deleteOrderItem(dc: DataConnect, vars: DeleteOrderItemVariables): MutationPromise<DeleteOrderItemData, DeleteOrderItemVariables>;

interface UpdateOrderStatusRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateOrderStatusVariables): MutationRef<UpdateOrderStatusData, UpdateOrderStatusVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateOrderStatusVariables): MutationRef<UpdateOrderStatusData, UpdateOrderStatusVariables>;
  operationName: string;
}
export const updateOrderStatusRef: UpdateOrderStatusRef;

export function updateOrderStatus(vars: UpdateOrderStatusVariables): MutationPromise<UpdateOrderStatusData, UpdateOrderStatusVariables>;
export function updateOrderStatus(dc: DataConnect, vars: UpdateOrderStatusVariables): MutationPromise<UpdateOrderStatusData, UpdateOrderStatusVariables>;

interface CreateRequestRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateRequestVariables): MutationRef<CreateRequestData, CreateRequestVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateRequestVariables): MutationRef<CreateRequestData, CreateRequestVariables>;
  operationName: string;
}
export const createRequestRef: CreateRequestRef;

export function createRequest(vars: CreateRequestVariables): MutationPromise<CreateRequestData, CreateRequestVariables>;
export function createRequest(dc: DataConnect, vars: CreateRequestVariables): MutationPromise<CreateRequestData, CreateRequestVariables>;

interface UpdateRequestStatusRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateRequestStatusVariables): MutationRef<UpdateRequestStatusData, UpdateRequestStatusVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateRequestStatusVariables): MutationRef<UpdateRequestStatusData, UpdateRequestStatusVariables>;
  operationName: string;
}
export const updateRequestStatusRef: UpdateRequestStatusRef;

export function updateRequestStatus(vars: UpdateRequestStatusVariables): MutationPromise<UpdateRequestStatusData, UpdateRequestStatusVariables>;
export function updateRequestStatus(dc: DataConnect, vars: UpdateRequestStatusVariables): MutationPromise<UpdateRequestStatusData, UpdateRequestStatusVariables>;

interface CreateDailySaleRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateDailySaleVariables): MutationRef<CreateDailySaleData, CreateDailySaleVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateDailySaleVariables): MutationRef<CreateDailySaleData, CreateDailySaleVariables>;
  operationName: string;
}
export const createDailySaleRef: CreateDailySaleRef;

export function createDailySale(vars: CreateDailySaleVariables): MutationPromise<CreateDailySaleData, CreateDailySaleVariables>;
export function createDailySale(dc: DataConnect, vars: CreateDailySaleVariables): MutationPromise<CreateDailySaleData, CreateDailySaleVariables>;

interface UpdateDailySaleRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateDailySaleVariables): MutationRef<UpdateDailySaleData, UpdateDailySaleVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateDailySaleVariables): MutationRef<UpdateDailySaleData, UpdateDailySaleVariables>;
  operationName: string;
}
export const updateDailySaleRef: UpdateDailySaleRef;

export function updateDailySale(vars: UpdateDailySaleVariables): MutationPromise<UpdateDailySaleData, UpdateDailySaleVariables>;
export function updateDailySale(dc: DataConnect, vars: UpdateDailySaleVariables): MutationPromise<UpdateDailySaleData, UpdateDailySaleVariables>;

interface ReviewDailySaleRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: ReviewDailySaleVariables): MutationRef<ReviewDailySaleData, ReviewDailySaleVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: ReviewDailySaleVariables): MutationRef<ReviewDailySaleData, ReviewDailySaleVariables>;
  operationName: string;
}
export const reviewDailySaleRef: ReviewDailySaleRef;

export function reviewDailySale(vars: ReviewDailySaleVariables): MutationPromise<ReviewDailySaleData, ReviewDailySaleVariables>;
export function reviewDailySale(dc: DataConnect, vars: ReviewDailySaleVariables): MutationPromise<ReviewDailySaleData, ReviewDailySaleVariables>;

interface CreateSaleRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateSaleVariables): MutationRef<CreateSaleData, CreateSaleVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateSaleVariables): MutationRef<CreateSaleData, CreateSaleVariables>;
  operationName: string;
}
export const createSaleRef: CreateSaleRef;

export function createSale(vars: CreateSaleVariables): MutationPromise<CreateSaleData, CreateSaleVariables>;
export function createSale(dc: DataConnect, vars: CreateSaleVariables): MutationPromise<CreateSaleData, CreateSaleVariables>;

interface CreateSaleItemRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateSaleItemVariables): MutationRef<CreateSaleItemData, CreateSaleItemVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateSaleItemVariables): MutationRef<CreateSaleItemData, CreateSaleItemVariables>;
  operationName: string;
}
export const createSaleItemRef: CreateSaleItemRef;

export function createSaleItem(vars: CreateSaleItemVariables): MutationPromise<CreateSaleItemData, CreateSaleItemVariables>;
export function createSaleItem(dc: DataConnect, vars: CreateSaleItemVariables): MutationPromise<CreateSaleItemData, CreateSaleItemVariables>;

interface UpdateSaleRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateSaleVariables): MutationRef<UpdateSaleData, UpdateSaleVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateSaleVariables): MutationRef<UpdateSaleData, UpdateSaleVariables>;
  operationName: string;
}
export const updateSaleRef: UpdateSaleRef;

export function updateSale(vars: UpdateSaleVariables): MutationPromise<UpdateSaleData, UpdateSaleVariables>;
export function updateSale(dc: DataConnect, vars: UpdateSaleVariables): MutationPromise<UpdateSaleData, UpdateSaleVariables>;

interface DeleteSaleRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteSaleVariables): MutationRef<DeleteSaleData, DeleteSaleVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteSaleVariables): MutationRef<DeleteSaleData, DeleteSaleVariables>;
  operationName: string;
}
export const deleteSaleRef: DeleteSaleRef;

export function deleteSale(vars: DeleteSaleVariables): MutationPromise<DeleteSaleData, DeleteSaleVariables>;
export function deleteSale(dc: DataConnect, vars: DeleteSaleVariables): MutationPromise<DeleteSaleData, DeleteSaleVariables>;

interface DeleteSaleItemRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: DeleteSaleItemVariables): MutationRef<DeleteSaleItemData, DeleteSaleItemVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: DeleteSaleItemVariables): MutationRef<DeleteSaleItemData, DeleteSaleItemVariables>;
  operationName: string;
}
export const deleteSaleItemRef: DeleteSaleItemRef;

export function deleteSaleItem(vars: DeleteSaleItemVariables): MutationPromise<DeleteSaleItemData, DeleteSaleItemVariables>;
export function deleteSaleItem(dc: DataConnect, vars: DeleteSaleItemVariables): MutationPromise<DeleteSaleItemData, DeleteSaleItemVariables>;

interface CreateCustomerRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateCustomerVariables): MutationRef<CreateCustomerData, CreateCustomerVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateCustomerVariables): MutationRef<CreateCustomerData, CreateCustomerVariables>;
  operationName: string;
}
export const createCustomerRef: CreateCustomerRef;

export function createCustomer(vars: CreateCustomerVariables): MutationPromise<CreateCustomerData, CreateCustomerVariables>;
export function createCustomer(dc: DataConnect, vars: CreateCustomerVariables): MutationPromise<CreateCustomerData, CreateCustomerVariables>;

interface UpdateCustomerRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: UpdateCustomerVariables): MutationRef<UpdateCustomerData, UpdateCustomerVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: UpdateCustomerVariables): MutationRef<UpdateCustomerData, UpdateCustomerVariables>;
  operationName: string;
}
export const updateCustomerRef: UpdateCustomerRef;

export function updateCustomer(vars: UpdateCustomerVariables): MutationPromise<UpdateCustomerData, UpdateCustomerVariables>;
export function updateCustomer(dc: DataConnect, vars: UpdateCustomerVariables): MutationPromise<UpdateCustomerData, UpdateCustomerVariables>;

interface CreateStockMovementRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateStockMovementVariables): MutationRef<CreateStockMovementData, CreateStockMovementVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateStockMovementVariables): MutationRef<CreateStockMovementData, CreateStockMovementVariables>;
  operationName: string;
}
export const createStockMovementRef: CreateStockMovementRef;

export function createStockMovement(vars: CreateStockMovementVariables): MutationPromise<CreateStockMovementData, CreateStockMovementVariables>;
export function createStockMovement(dc: DataConnect, vars: CreateStockMovementVariables): MutationPromise<CreateStockMovementData, CreateStockMovementVariables>;

interface ListProductsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListProductsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListProductsData, undefined>;
  operationName: string;
}
export const listProductsRef: ListProductsRef;

export function listProducts(options?: ExecuteQueryOptions): QueryPromise<ListProductsData, undefined>;
export function listProducts(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListProductsData, undefined>;

interface ListProductsStaffRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListProductsStaffData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListProductsStaffData, undefined>;
  operationName: string;
}
export const listProductsStaffRef: ListProductsStaffRef;

export function listProductsStaff(options?: ExecuteQueryOptions): QueryPromise<ListProductsStaffData, undefined>;
export function listProductsStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListProductsStaffData, undefined>;

interface GetProfileByFirebaseUidRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: GetProfileByFirebaseUidVariables): QueryRef<GetProfileByFirebaseUidData, GetProfileByFirebaseUidVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: GetProfileByFirebaseUidVariables): QueryRef<GetProfileByFirebaseUidData, GetProfileByFirebaseUidVariables>;
  operationName: string;
}
export const getProfileByFirebaseUidRef: GetProfileByFirebaseUidRef;

export function getProfileByFirebaseUid(vars: GetProfileByFirebaseUidVariables, options?: ExecuteQueryOptions): QueryPromise<GetProfileByFirebaseUidData, GetProfileByFirebaseUidVariables>;
export function getProfileByFirebaseUid(dc: DataConnect, vars: GetProfileByFirebaseUidVariables, options?: ExecuteQueryOptions): QueryPromise<GetProfileByFirebaseUidData, GetProfileByFirebaseUidVariables>;

interface ListProfilesStaffRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListProfilesStaffData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListProfilesStaffData, undefined>;
  operationName: string;
}
export const listProfilesStaffRef: ListProfilesStaffRef;

export function listProfilesStaff(options?: ExecuteQueryOptions): QueryPromise<ListProfilesStaffData, undefined>;
export function listProfilesStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListProfilesStaffData, undefined>;

interface ListOrdersStaffRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListOrdersStaffData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListOrdersStaffData, undefined>;
  operationName: string;
}
export const listOrdersStaffRef: ListOrdersStaffRef;

export function listOrdersStaff(options?: ExecuteQueryOptions): QueryPromise<ListOrdersStaffData, undefined>;
export function listOrdersStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListOrdersStaffData, undefined>;

interface ListMyOrdersRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMyOrdersData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListMyOrdersData, undefined>;
  operationName: string;
}
export const listMyOrdersRef: ListMyOrdersRef;

export function listMyOrders(options?: ExecuteQueryOptions): QueryPromise<ListMyOrdersData, undefined>;
export function listMyOrders(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListMyOrdersData, undefined>;

interface ListRequestsStaffRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListRequestsStaffData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListRequestsStaffData, undefined>;
  operationName: string;
}
export const listRequestsStaffRef: ListRequestsStaffRef;

export function listRequestsStaff(options?: ExecuteQueryOptions): QueryPromise<ListRequestsStaffData, undefined>;
export function listRequestsStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListRequestsStaffData, undefined>;

interface ListMyRequestsRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMyRequestsData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListMyRequestsData, undefined>;
  operationName: string;
}
export const listMyRequestsRef: ListMyRequestsRef;

export function listMyRequests(options?: ExecuteQueryOptions): QueryPromise<ListMyRequestsData, undefined>;
export function listMyRequests(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListMyRequestsData, undefined>;

interface ListDailySalesStaffRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListDailySalesStaffData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListDailySalesStaffData, undefined>;
  operationName: string;
}
export const listDailySalesStaffRef: ListDailySalesStaffRef;

export function listDailySalesStaff(options?: ExecuteQueryOptions): QueryPromise<ListDailySalesStaffData, undefined>;
export function listDailySalesStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListDailySalesStaffData, undefined>;

interface ListSalesStaffRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListSalesStaffData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListSalesStaffData, undefined>;
  operationName: string;
}
export const listSalesStaffRef: ListSalesStaffRef;

export function listSalesStaff(options?: ExecuteQueryOptions): QueryPromise<ListSalesStaffData, undefined>;
export function listSalesStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListSalesStaffData, undefined>;

interface ListCustomersStaffRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListCustomersStaffData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListCustomersStaffData, undefined>;
  operationName: string;
}
export const listCustomersStaffRef: ListCustomersStaffRef;

export function listCustomersStaff(options?: ExecuteQueryOptions): QueryPromise<ListCustomersStaffData, undefined>;
export function listCustomersStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListCustomersStaffData, undefined>;

interface ListStockMovementsStaffRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListStockMovementsStaffData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListStockMovementsStaffData, undefined>;
  operationName: string;
}
export const listStockMovementsStaffRef: ListStockMovementsStaffRef;

export function listStockMovementsStaff(options?: ExecuteQueryOptions): QueryPromise<ListStockMovementsStaffData, undefined>;
export function listStockMovementsStaff(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListStockMovementsStaffData, undefined>;

