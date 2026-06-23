namespace WorkKeeper.Core.Common;

public class Result<T>
{
    public bool IsSuccess { get; private set; }
    public T? Value { get; private set; }
    public string? Error { get; private set; }
    public List<string> Warnings { get; private set; } = new();

    private Result(bool isSuccess, T? value, string? error, List<string>? warnings = null)
    {
        IsSuccess = isSuccess;
        Value = value;
        Error = error;
        Warnings = warnings ?? new List<string>();
    }

    public static Result<T> Success(T value, List<string>? warnings = null)
        => new(true, value, null, warnings);

    public static Result<T> Failure(string error)
        => new(false, default, error);
}

public class Result
{
    public bool IsSuccess { get; private set; }
    public string? Error { get; private set; }

    private Result(bool isSuccess, string? error)
    {
        IsSuccess = isSuccess;
        Error = error;
    }

    public static Result Success() => new(true, null);
    public static Result Failure(string error) => new(false, error);
}
