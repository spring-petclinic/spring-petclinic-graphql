package org.springframework.samples.petclinic.graphql;

import org.junit.jupiter.api.Test;
import org.springframework.graphql.execution.ErrorType;

import static org.assertj.core.api.Assertions.assertThat;

public class OwnerControllerTests extends AbstractClinicGraphqlTests{

    @Test
    public void owners_no_sort_order() {
        // language=GraphQL
        var query = """
            query {
                owners(first: 5) { edges { node { id } } }
            }
            """;

        // by default results are orderd by id
        userRoleGraphQlTester.document(query)
            .execute()
            .path("owners.edges").entityList(Object.class).hasSize(5)
            .path("owners.edges[0].node.id").entity(Integer.class).isEqualTo(1)
            .path("owners.edges[1].node.id").entity(Integer.class).isEqualTo(2)
            .path("owners.edges[2].node.id").entity(Integer.class).isEqualTo(3)
            .path("owners.edges[3].node.id").entity(Integer.class).isEqualTo(4)
            .path("owners.edges[4].node.id").entity(Integer.class).isEqualTo(5)
        ;
    }

    @Test
    public void owners_after() {
        // language=GraphQL
        var query = """
            query {
                owners(first: 5, after:"T18y") { edges { node { id } } }
            }
            """;

        // by default results are orderd by id
        userRoleGraphQlTester.document(query)
            .execute()
            .path("owners.edges").entityList(Object.class).hasSize(5)
            .path("owners.edges[0].node.id").entity(Integer.class).isEqualTo(4)
            .path("owners.edges[1].node.id").entity(Integer.class).isEqualTo(5)
            .path("owners.edges[2].node.id").entity(Integer.class).isEqualTo(6)
            .path("owners.edges[3].node.id").entity(Integer.class).isEqualTo(7)
            .path("owners.edges[4].node.id").entity(Integer.class).isEqualTo(8)
        ;
    }

    @Test
    public void owners_order_by_lastname() {
        // language=GraphQL
        var query = """
            query {
                owners(first: 3,
                       after: "T18z",
                       order: [{field: lastName}])
                       { edges { node { id lastName firstName } } }
            }
            """;

        userRoleGraphQlTester.document(query)
            .execute()
            .path("owners.edges").entityList(Object.class).hasSize(3)
            .path("owners.edges[0].node.id").entity(Integer.class).isEqualTo(6)
            .path("owners.edges[1].node.id").entity(Integer.class).isEqualTo(17)
            .path("owners.edges[2].node.id").entity(Integer.class).isEqualTo(2)
        ;
    }

    @Test
    public void owners_order_by_lastname_and_firstname() {
        // language=GraphQL
        var query = """
            query {
                owners(first: 3,
                       after: "T18z",
                       order: [{field: lastName}, {field:firstName, direction:DESC}])
                       { edges { node { id lastName firstName } } }
            }
            """;

        userRoleGraphQlTester.document(query)
            .execute()
            .path("owners.edges").entityList(Object.class).hasSize(3)
            .path("owners.edges[0].node.id").entity(Integer.class).isEqualTo(6)
            .path("owners.edges[1].node.id").entity(Integer.class).isEqualTo(17)
            .path("owners.edges[2].node.id").entity(Integer.class).isEqualTo(4)
        ;
    }

    @Test
    public void owners_order_by_and_filter() {
        // language=GraphQL
        var query = """
            query {
                owners(first: 10, order:
                       [{field: lastName}]
                       filter: {lastName: "du"},
                       after: "T18w")
                       { edges { node { id lastName firstName } } }
            }
            """;

        userRoleGraphQlTester.document(query)
            .execute()
            .path("owners.edges").entityList(Object.class).hasSize(2)
            .path("owners.edges[0].node.id").entity(Integer.class).isEqualTo(30)
            .path("owners.edges[1].node.id").entity(Integer.class).isEqualTo(21)
        ;
    }

    @Test
    public void owners_filter() {
        // language=GraphQL
        var query = """
            query {
                owners(first: 10,
                       filter: {lastName: "du"},
                       after: "T18w")
                       { edges { node { id lastName firstName } } }
            }
            """;

        userRoleGraphQlTester.document(query)
            .execute()
            .path("owners.edges").entityList(Object.class).hasSize(2)
            .path("owners.edges[0].node.id").entity(Integer.class).isEqualTo(21)
            .path("owners.edges[1].node.id").entity(Integer.class).isEqualTo(30)
        ;
    }

    @Test
    public void addOwner_shouldCreateOwner() {
        // language=GraphQL
        var mutation = """
            mutation {
                addOwner(input: {
                    firstName: "Claire"
                    lastName: "Moreau"
                    address: "12 Rue Victor Hugo"
                    city: "Lyon"
                    telephone: "+33 4 72 00 00 00"
                }) {
                    owner {
                        id
                        firstName
                        lastName
                        city
                        telephone
                    }
                }
            }
            """;

        userRoleGraphQlTester.document(mutation)
            .execute()
            .path("addOwner.owner.id").hasValue()
            .path("addOwner.owner.firstName").entity(String.class).isEqualTo("Claire")
            .path("addOwner.owner.lastName").entity(String.class).isEqualTo("Moreau")
            .path("addOwner.owner.city").entity(String.class).isEqualTo("Lyon")
            .path("addOwner.owner.telephone").entity(String.class).isEqualTo("+33 4 72 00 00 00");
    }

    @Test
    public void updateOwner_shouldUpdateFields() {
        // language=GraphQL
        var mutation = """
            mutation {
                updateOwner(input: {
                    ownerId: 1
                    city: "Verona"
                    address: "42 Updated Way"
                }) {
                    owner {
                        id
                        firstName
                        lastName
                        city
                        address
                    }
                }
            }
            """;

        userRoleGraphQlTester.document(mutation)
            .execute()
            .path("updateOwner.owner.id").entity(Integer.class).isEqualTo(1)
            .path("updateOwner.owner.firstName").entity(String.class).isEqualTo("George")
            .path("updateOwner.owner.lastName").entity(String.class).isEqualTo("Franklin")
            .path("updateOwner.owner.city").entity(String.class).isEqualTo("Verona")
            .path("updateOwner.owner.address").entity(String.class).isEqualTo("42 Updated Way");
    }

}
