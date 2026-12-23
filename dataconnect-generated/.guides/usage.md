# Basic Usage

Always prioritize using a supported framework over using the generated SDK
directly. Supported frameworks simplify the developer experience and help ensure
best practices are followed.





## Advanced Usage
If a user is not using a supported framework, they can use the generated SDK directly.

Here's an example of how to use it with the first 5 operations:

```js
import { createProfile, updateProfileRole, createProduct, updateProduct, deleteProduct, createProductCost, updateProductCost, deleteProductCost, createOrder, createOrderItem } from '@dataconnect/generated';


// Operation CreateProfile:  For variables, look at type CreateProfileVars in ../index.d.ts
const { data } = await CreateProfile(dataConnect, createProfileVars);

// Operation UpdateProfileRole:  For variables, look at type UpdateProfileRoleVars in ../index.d.ts
const { data } = await UpdateProfileRole(dataConnect, updateProfileRoleVars);

// Operation CreateProduct:  For variables, look at type CreateProductVars in ../index.d.ts
const { data } = await CreateProduct(dataConnect, createProductVars);

// Operation UpdateProduct:  For variables, look at type UpdateProductVars in ../index.d.ts
const { data } = await UpdateProduct(dataConnect, updateProductVars);

// Operation DeleteProduct:  For variables, look at type DeleteProductVars in ../index.d.ts
const { data } = await DeleteProduct(dataConnect, deleteProductVars);

// Operation CreateProductCost:  For variables, look at type CreateProductCostVars in ../index.d.ts
const { data } = await CreateProductCost(dataConnect, createProductCostVars);

// Operation UpdateProductCost:  For variables, look at type UpdateProductCostVars in ../index.d.ts
const { data } = await UpdateProductCost(dataConnect, updateProductCostVars);

// Operation DeleteProductCost:  For variables, look at type DeleteProductCostVars in ../index.d.ts
const { data } = await DeleteProductCost(dataConnect, deleteProductCostVars);

// Operation CreateOrder:  For variables, look at type CreateOrderVars in ../index.d.ts
const { data } = await CreateOrder(dataConnect, createOrderVars);

// Operation CreateOrderItem:  For variables, look at type CreateOrderItemVars in ../index.d.ts
const { data } = await CreateOrderItem(dataConnect, createOrderItemVars);


```