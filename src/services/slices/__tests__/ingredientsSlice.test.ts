import { ingredientsSlice, fetchIngredients } from '../ingredientsSlice';
import { TIngredient } from '../../../utils/types';

const testIngredient: TIngredient = {
  _id: 'test-id-1',
  name: 'Тестовый ингредиент',
  type: 'main',
  proteins: 1,
  fat: 1,
  carbohydrates: 1,
  calories: 1,
  price: 100,
  image: '',
  image_large: '',
  image_mobile: ''
};

describe('редьюсер ingredientsSlice', () => {
  const initialState = ingredientsSlice.getInitialState();

  it('возвращает initialState при неизвестном экшене и undefined-состоянии', () => {
    const state = ingredientsSlice.reducer(undefined, { type: 'UNKNOWN' });
    expect(state).toEqual(initialState);
  });

  describe('асинхронный экшен fetchIngredients', () => {
    it('pending включает isLoading и сбрасывает error', () => {
      const stateBefore = { ...initialState, error: 'старая ошибка' };
      const state = ingredientsSlice.reducer(
        stateBefore,
        fetchIngredients.pending('test-request-id', undefined)
      );
      expect(state.isLoading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('rejected выключает isLoading и записывает текст ошибки', () => {
      const stateBefore = { ...initialState, isLoading: true };
      const state = ingredientsSlice.reducer(
        stateBefore,
        fetchIngredients.rejected(
          new Error('Ошибка сети'),
          'test-request-id',
          undefined
        )
      );
      expect(state.isLoading).toBe(false);
      expect(state.error).toBe('Ошибка сети');
    });

    it('fulfilled выключает isLoading и записывает список ингредиентов', () => {
      const stateBefore = { ...initialState, isLoading: true };
      const state = ingredientsSlice.reducer(
        stateBefore,
        fetchIngredients.fulfilled(
          [testIngredient],
          'test-request-id',
          undefined
        )
      );
      expect(state.isLoading).toBe(false);
      expect(state.ingredients).toEqual([testIngredient]);
    });
  });
});
