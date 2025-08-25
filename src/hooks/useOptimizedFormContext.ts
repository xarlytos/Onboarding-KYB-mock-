import { useCallback, useMemo, useRef } from 'react';
import { useFormContext, FieldPath, FieldValues, UseControllerProps } from 'react-hook-form';

/**
 * Optimized form context hook that reduces unnecessary re-renders
 * by memoizing field controllers and providing optimized update functions
 */
export const useOptimizedFormContext = <TFieldValues extends FieldValues = FieldValues>() => {
  const formContext = useFormContext<TFieldValues>();
  const fieldControllersRef = useRef<Map<string, any>>(new Map());

  // Memoized form methods to prevent unnecessary re-renders
  const optimizedMethods = useMemo(() => ({
    setValue: formContext.setValue,
    getValues: formContext.getValues,
    trigger: formContext.trigger,
    clearErrors: formContext.clearErrors,
    setError: formContext.setError,
    watch: formContext.watch,
    formState: formContext.formState,
  }), [
    formContext.setValue,
    formContext.getValues,
    formContext.trigger,
    formContext.clearErrors,
    formContext.setError,
    formContext.watch,
    formContext.formState,
  ]);

  // Optimized field controller that caches controllers for frequently accessed fields
  const useOptimizedController = useCallback(<
    TFieldName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
  >(props: UseControllerProps<TFieldValues, TFieldName>) => {
    const cacheKey = `${props.name}-${JSON.stringify(props.rules || {})}`;
    
    if (!fieldControllersRef.current.has(cacheKey)) {
      fieldControllersRef.current.set(cacheKey, formContext.control);
    }

    return formContext.control;
  }, [formContext.control]);

  // Batch updates to reduce re-renders
  const batchSetValues = useCallback((updates: Partial<TFieldValues>) => {
    Object.entries(updates).forEach(([key, value]) => {
      formContext.setValue(key as FieldPath<TFieldValues>, value, { shouldValidate: false });
    });
    // Trigger validation once after all updates
    formContext.trigger();
  }, [formContext.setValue, formContext.trigger]);

  // Optimized field watcher that only subscribes to specific fields
  const watchField = useCallback(<TFieldName extends FieldPath<TFieldValues>>(
    fieldName: TFieldName,
    defaultValue?: any
  ) => {
    return formContext.watch(fieldName, defaultValue);
  }, [formContext.watch]);

  // Optimized error checker that memoizes error states
  const getFieldError = useCallback(<TFieldName extends FieldPath<TFieldValues>>(
    fieldName: TFieldName
  ) => {
    return formContext.formState.errors[fieldName];
  }, [formContext.formState.errors]);

  // Check if field is dirty without causing re-renders
  const isFieldDirty = useCallback(<TFieldName extends FieldPath<TFieldValues>>(
    fieldName: TFieldName
  ) => {
    return formContext.formState.dirtyFields[fieldName] ?? false;
  }, [formContext.formState.dirtyFields]);

  // Optimized validation trigger
  const validateField = useCallback(<TFieldName extends FieldPath<TFieldValues>>(
    fieldName: TFieldName
  ) => {
    return formContext.trigger(fieldName);
  }, [formContext.trigger]);

  return {
    ...optimizedMethods,
    control: formContext.control,
    useOptimizedController,
    batchSetValues,
    watchField,
    getFieldError,
    isFieldDirty,
    validateField,
  };
};

/**
 * Hook for optimizing form arrays (like representatives or documents)
 * Provides memoized operations and reduces re-renders when managing arrays
 */
export const useOptimizedFieldArray = <TFieldValues extends FieldValues>(
  name: FieldPath<TFieldValues>
) => {
  const { control, getValues, setValue, trigger } = useOptimizedFormContext<TFieldValues>();
  const arrayRef = useRef<any[]>([]);

  // Memoized array operations
  const operations = useMemo(() => {
    const getCurrentArray = () => getValues(name) || [];
    
    const append = (item: any) => {
      const currentArray = getCurrentArray();
      const newArray = [...currentArray, item];
      setValue(name, newArray as any);
      arrayRef.current = newArray;
      return newArray.length - 1; // Return new item index
    };

    const remove = (index: number) => {
      const currentArray = getCurrentArray();
      if (index >= 0 && index < currentArray.length) {
        const newArray = currentArray.filter((_: any, i: number) => i !== index);
        setValue(name, newArray as any);
        arrayRef.current = newArray;
      }
    };

    const update = (index: number, item: any) => {
      const currentArray = getCurrentArray();
      if (index >= 0 && index < currentArray.length) {
        const newArray = [...currentArray];
        newArray[index] = item;
        setValue(name, newArray as any);
        arrayRef.current = newArray;
      }
    };

    const move = (from: number, to: number) => {
      const currentArray = getCurrentArray();
      if (from >= 0 && from < currentArray.length && to >= 0 && to < currentArray.length) {
        const newArray = [...currentArray];
        const item = newArray.splice(from, 1)[0];
        newArray.splice(to, 0, item);
        setValue(name, newArray as any);
        arrayRef.current = newArray;
      }
    };

    const clear = () => {
      setValue(name, [] as any);
      arrayRef.current = [];
    };

    return {
      append,
      remove,
      update,
      move,
      clear,
      getCurrentArray,
    };
  }, [name, getValues, setValue]);

  return {
    ...operations,
    control,
    name,
  };
};

/**
 * Performance monitoring hook for forms
 * Helps identify performance bottlenecks in form components
 */
export const useFormPerformanceMonitor = (componentName: string) => {
  const renderCountRef = useRef(0);
  const lastRenderTime = useRef(Date.now());

  renderCountRef.current += 1;

  const now = Date.now();
  const timeSinceLastRender = now - lastRenderTime.current;
  lastRenderTime.current = now;

  // Log performance metrics in development
  if (process.env.NODE_ENV === 'development') {
    if (renderCountRef.current > 10 && timeSinceLastRender < 100) {
      console.warn(
        `[Form Performance] ${componentName} rendered ${renderCountRef.current} times. ` +
        `Last render: ${timeSinceLastRender}ms ago. Consider optimizations.`
      );
    }
  }

  return {
    renderCount: renderCountRef.current,
    timeSinceLastRender,
  };
};