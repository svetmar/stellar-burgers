import {
  constructorSlice,
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearOrderModalData,
  createOrder
} from '../constructorSlice';
import { TIngredient, TOrder } from '../../../utils/types';

const bun: TIngredient = {
  _id: 'bun-1',
  name: 'Тестовая булка',
  type: 'bun',
  proteins: 1,
  fat: 1,
  carbohydrates: 1,
  calories: 1,
  price: 1000,
  image: '',
  image_large: '',
  image_mobile: ''
};

const filling: TIngredient = {
  _id: 'filling-1',
  name: 'Тестовая начинка',
  type: 'main',
  proteins: 1,
  fat: 1,
  carbohydrates: 1,
  calories: 1,
  price: 200,
  image: '',
  image_large: '',
  image_mobile: ''
};

const orderResponse = {
  _id: 'order-1',
  status: 'done',
  name: 'Тестовый заказ',
  owner: {
    name: 'Test User',
    email: 'test@example.com',
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z'
  },
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  number: 12345,
  price: 1200
};

describe('редьюсер constructorSlice (burgerConstructor)', () => {
  const initialState = constructorSlice.getInitialState();

  it('возвращает initialState при неизвестном экшене и undefined-состоянии', () => {
    const state = constructorSlice.reducer(undefined, { type: 'UNKNOWN' });
    expect(state).toEqual(initialState);
  });

  describe('синхронные экшены', () => {
    it('addIngredient добавляет булку в поле bun', () => {
      const state = constructorSlice.reducer(initialState, addIngredient(bun));
      expect(state.bun).toMatchObject(bun);
      expect(state.bun?.id).toEqual(expect.any(String));
      expect(state.ingredients).toHaveLength(0);
    });

    it('addIngredient добавляет начинку в конец списка ingredients', () => {
      const state = constructorSlice.reducer(
        initialState,
        addIngredient(filling)
      );
      expect(state.bun).toBeNull();
      expect(state.ingredients).toHaveLength(1);
      expect(state.ingredients[0]).toMatchObject(filling);
      expect(state.ingredients[0].id).toEqual(expect.any(String));
    });

    it('removeIngredient удаляет ингредиент по id', () => {
      const stateWithFilling = constructorSlice.reducer(
        initialState,
        addIngredient(filling)
      );
      const idToRemove = stateWithFilling.ingredients[0].id;
      const state = constructorSlice.reducer(
        stateWithFilling,
        removeIngredient(idToRemove)
      );
      expect(state.ingredients).toHaveLength(0);
    });

    it('moveIngredient меняет местами ингредиенты при направлении "down"', () => {
      let state = constructorSlice.reducer(initialState, addIngredient(filling));
      state = constructorSlice.reducer(
        state,
        addIngredient({ ...filling, _id: 'filling-2', name: 'Вторая начинка' })
      );
      const firstId = state.ingredients[0].id;
      const secondId = state.ingredients[1].id;

      const moved = constructorSlice.reducer(
        state,
        moveIngredient({ index: 0, direction: 'down' })
      );

      expect(moved.ingredients[0].id).toBe(secondId);
      expect(moved.ingredients[1].id).toBe(firstId);
    });

    it('moveIngredient не меняет порядок, если индекс выходит за границы массива', () => {
      const state = constructorSlice.reducer(initialState, addIngredient(filling));
      const moved = constructorSlice.reducer(
        state,
        moveIngredient({ index: 0, direction: 'up' })
      );
      expect(moved.ingredients).toEqual(state.ingredients);
    });

    it('clearOrderModalData очищает данные модалки заказа', () => {
      const stateWithOrder = {
        ...initialState,
        orderModalData: orderResponse as unknown as TOrder
      };
      const state = constructorSlice.reducer(
        stateWithOrder,
        clearOrderModalData()
      );
      expect(state.orderModalData).toBeNull();
    });
  });

  describe('асинхронный экшен createOrder', () => {
    const ids = ['bun-1', 'filling-1', 'bun-1'];

    it('pending включает orderRequest и сбрасывает error', () => {
      const stateBefore = { ...initialState, error: 'старая ошибка' };
      const state = constructorSlice.reducer(
        stateBefore,
        createOrder.pending('test-request-id', ids)
      );
      expect(state.orderRequest).toBe(true);
      expect(state.error).toBeNull();
    });

    it('rejected выключает orderRequest и записывает текст ошибки', () => {
      const stateBefore = { ...initialState, orderRequest: true };
      const state = constructorSlice.reducer(
        stateBefore,
        createOrder.rejected(
          new Error('Не удалось создать заказ'),
          'test-request-id',
          ids
        )
      );
      expect(state.orderRequest).toBe(false);
      expect(state.error).toBe('Не удалось создать заказ');
    });

    it('fulfilled записывает данные заказа и очищает конструктор', () => {
      const stateBefore = {
        ...initialState,
        orderRequest: true,
        bun: { ...bun, id: 'uuid-1' },
        ingredients: [{ ...filling, id: 'uuid-2' }]
      };
      const state = constructorSlice.reducer(
        stateBefore,
        createOrder.fulfilled(orderResponse, 'test-request-id', ids)
      );
      expect(state.orderRequest).toBe(false);
      expect(state.orderModalData).toEqual(orderResponse);
      expect(state.bun).toBeNull();
      expect(state.ingredients).toEqual([]);
    });
  });
});
