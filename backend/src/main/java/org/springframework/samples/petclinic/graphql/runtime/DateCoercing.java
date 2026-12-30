package org.springframework.samples.petclinic.graphql.runtime;

import graphql.GraphQLContext;
import graphql.execution.CoercedVariables;
import graphql.language.StringValue;
import graphql.language.Value;
import graphql.schema.Coercing;
import graphql.schema.CoercingParseLiteralException;
import graphql.schema.CoercingParseValueException;
import graphql.schema.CoercingSerializeException;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

import static java.lang.String.format;

/**
 * Implements own date format (yyyy/MM/dd) for our own "Date" scalar type
 *
 * @author Nils Hartmann (nils@nilshartmann.net)
 */
public class DateCoercing implements Coercing<LocalDate, String> {
    private static DateTimeFormatter createIsoDateFormat() {
        return DateTimeFormatter.ofPattern("yyyy/MM/dd");
    }

    @Override
    public String serialize(Object input, GraphQLContext graphQLContext, Locale locale) throws CoercingSerializeException {
        if (input instanceof LocalDate localDate) {
            return createIsoDateFormat().format(localDate);
        }
        throw new CoercingSerializeException("Expected a LocalDate object, got: " + input);
    }

    @Override
    public LocalDate parseValue(Object input, GraphQLContext graphQLContext, Locale locale) throws CoercingParseValueException {
        if (input instanceof LocalDate localDate) {
            return localDate;
        } else if (input instanceof String stringValue) {
            try {
                return fromString(stringValue);
            } catch (IllegalArgumentException ex) {
                throw new CoercingParseValueException(ex.getMessage(), ex);
            }
        }
        throw new CoercingParseValueException("Expected a String or LocalDate value for Date scalar, got: " + input);
    }

    @Override
    public LocalDate parseLiteral(Value<?> input, CoercedVariables variables, GraphQLContext graphQLContext, Locale locale) throws CoercingParseLiteralException {
        if (input instanceof StringValue stringValue) {
            try {
                return fromString(stringValue.getValue());
            } catch (IllegalArgumentException ex) {
                throw new CoercingParseLiteralException(ex.getMessage(), ex);
            }
        }
        throw new CoercingParseLiteralException("Unsupported input in DateScalarType: " + input);
    }

    private static LocalDate fromString(String input) {
        try {
            return LocalDate.parse(input, createIsoDateFormat());
        } catch (Exception e) {
            throw new IllegalArgumentException(format("Could not parse date from String '%s': %s", input, e.getLocalizedMessage()), e);
        }
    }
}
